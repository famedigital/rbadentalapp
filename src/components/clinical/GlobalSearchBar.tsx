import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileText, Package, Pill, Search, User, X } from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { Patient360Modal } from '../patients/Patient360Modal';
import { BottomSheet } from '../layout/BottomSheet';
import type { PharmacyItem } from '../../types/dental';

interface GlobalSearchBarProps {
  onSelectPatient?: (patientId: string) => void;
  onSelectMedicine?: () => void;
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  onSelectPatient,
  onSelectMedicine,
}) => {
  const patients = useDentalStore((s) => s.patients);
  const pharmacy = useDentalStore((s) => s.pharmacy);
  const setActivePatient = useDentalStore((s) => s.setActivePatient);
  const setActiveTab = useDentalStore((s) => s.setActiveTab);
  const openPatientIn3D = useDentalStore((s) => s.openPatientIn3D);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [modalPatientId, setModalPatientId] = useState<string | null>(null);
  const [selectedMed, setSelectedMed] = useState<PharmacyItem | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setOpen(true);
      } else if (e.key === 'Escape') {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return { patients: [], medicines: [], reports: [] };

    const matchedPatients = patients
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.cid ?? '').toLowerCase().includes(q) ||
          p.serviceNo.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q) ||
          p.unit.toLowerCase().includes(q)
      )
      .slice(0, 5);

    const matchedMeds = pharmacy
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.genericName.toLowerCase().includes(q) ||
          m.batchNo.toLowerCase().includes(q) ||
          m.category.toLowerCase().includes(q)
      )
      .slice(0, 4);

    const matchedReports: Array<{
      id: string;
      patientId: string;
      patientName: string;
      title: string;
      subtitle: string;
    }> = [];

    for (const p of patients) {
      for (const log of Object.values(p.teeth).flatMap((t) => t.logs)) {
        if (
          log.title.toLowerCase().includes(q) ||
          log.details.toLowerCase().includes(q) ||
          String(log.toothFdi).includes(q)
        ) {
          matchedReports.push({
            id: log.id,
            patientId: p.id,
            patientName: `${p.rank ? `${p.rank} ` : ''}${p.name}`,
            title: `Tooth #${log.toothFdi}: ${log.title}`,
            subtitle: `${log.kind.toUpperCase()} • ${log.timestamp}`,
          });
        }
      }
      for (const s of p.soapNotes) {
        if (
          s.assessment.toLowerCase().includes(q) ||
          s.plan.toLowerCase().includes(q) ||
          s.subjective.toLowerCase().includes(q)
        ) {
          matchedReports.push({
            id: s.id,
            patientId: p.id,
            patientName: `${p.rank ? `${p.rank} ` : ''}${p.name}`,
            title: `SOAP: ${s.assessment}`,
            subtitle: `Plan: ${s.plan} • ${s.date}`,
          });
        }
      }
      if (matchedReports.length >= 5) break;
    }

    return {
      patients: matchedPatients,
      medicines: matchedMeds,
      reports: matchedReports.slice(0, 5),
    };
  }, [q, patients, pharmacy]);

  const hasAny =
    results.patients.length > 0 || results.medicines.length > 0 || results.reports.length > 0;

  return (
    <div className="relative flex-1 max-w-md">
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-[var(--os-ink-soft)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search patients, visits, medicines…"
          className="w-full pl-8 pr-12 py-1.5 rounded-full bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)] placeholder:text-[var(--os-ink-soft)] focus:outline-none focus:border-[var(--os-ink)] shadow-[var(--os-shadow)] transition"
        />
        {!query ? (
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md bg-[var(--os-card-2)] border border-[var(--os-line)] text-[9px] font-bold text-[var(--os-ink-soft)] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
            ⌘K
          </kbd>
        ) : (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(false);
            }}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--os-ink-soft)] hover:text-[var(--os-ink)]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && q.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1.5 z-50 glass-card-glow rounded-2xl p-2 max-h-80 overflow-y-auto shadow-2xl space-y-2">
          {!hasAny && (
            <p className="text-xs text-[var(--os-ink-soft)] text-center py-4">
              No patients, medicines, or reports matching &ldquo;{query}&rdquo;
            </p>
          )}

          {results.patients.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-[9px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)]">
                Patients ({results.patients.length})
              </p>
              {results.patients.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePatient(p.id);
                    setModalPatientId(p.id);
                    setOpen(false);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl hover:bg-[var(--os-card-2)] text-left flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <User className="w-3.5 h-3.5 text-[var(--os-coral)] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--os-ink)] truncate">
                        {p.rank ? `${p.rank} ` : ''}
                        {p.name}
                      </p>
                      <p className="text-[10px] text-[var(--os-ink-soft)] truncate">
                        CID: {p.cid} • {p.phone}
                      </p>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--os-coral-soft)] text-[var(--os-coral)] shrink-0">
                    Patient 360
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.medicines.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                Medicines ({results.medicines.length})
              </p>
              {results.medicines.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setSelectedMed(m);
                    setOpen(false);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl hover:bg-[var(--os-card-2)] text-left flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Pill className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--os-ink)] truncate">{m.name}</p>
                      <p className="text-[10px] text-[var(--os-ink-soft)] truncate">
                        {m.genericName} • Batch {m.batchNo} • Stock: {m.stock}
                      </p>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 shrink-0">
                    Pharmacy
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.reports.length > 0 && (
            <div className="space-y-1">
              <p className="px-2 text-[9px] font-bold uppercase tracking-wider text-amber-300">
                Clinical Reports &amp; Logs ({results.reports.length})
              </p>
              {results.reports.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setActivePatient(r.patientId);
                    setModalPatientId(r.patientId);
                    setOpen(false);
                  }}
                  className="w-full px-2.5 py-2 rounded-xl hover:bg-[var(--os-card-2)] text-left flex items-center justify-between gap-2 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[var(--os-ink)] truncate">{r.title}</p>
                      <p className="text-[10px] text-[var(--os-ink-soft)] truncate">
                        {r.patientName} • {r.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 shrink-0">
                    3D / Log
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <Patient360Modal
        open={Boolean(modalPatientId)}
        patientId={modalPatientId}
        onClose={() => setModalPatientId(null)}
        onOpen3D={(id) => {
          setModalPatientId(null);
          if (onSelectPatient) onSelectPatient(id);
          else openPatientIn3D(id);
        }}
      />

      <BottomSheet
        open={Boolean(selectedMed)}
        onClose={() => setSelectedMed(null)}
        title={selectedMed ? selectedMed.name : ''}
        subtitle={
          selectedMed ? `${selectedMed.genericName} • ${selectedMed.category} • ${selectedMed.dosageForm}` : ''
        }
      >
        {selectedMed && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">Stock Available</p>
                <p className="text-base font-extrabold text-emerald-300">
                  {selectedMed.stock} {selectedMed.unit}
                </p>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">FEFO Batch</p>
                <p className="font-mono font-bold text-[var(--os-ink)]">{selectedMed.batchNo}</p>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">Expiry Date</p>
                <p className="font-mono font-bold text-amber-300">{selectedMed.expiry}</p>
              </div>
            </div>
            <div className="p-3 rounded-xl glass-card text-xs text-[var(--os-ink-2)] flex items-center gap-2">
              <Package className="w-4 h-4 text-[var(--os-coral)] shrink-0" />
              <span>
                Storage: {selectedMed.storage} • Reorder Level: ≤ {selectedMed.reorderLevel}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedMed(null);
                if (onSelectMedicine) onSelectMedicine();
                else setActiveTab('pharmacy');
              }}
              className="w-full py-2.5 rounded-xl gemini-btn text-xs font-bold cursor-pointer"
            >
              Open Full Pharmacy POS
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
