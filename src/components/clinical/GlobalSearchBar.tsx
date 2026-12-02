import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Box,
  CalendarDays,
  Camera,
  ClipboardPlus,
  FileText,
  FlaskConical,
  LayoutDashboard,
  Package,
  Pill,
  Search,
  Stethoscope,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { Patient360Modal } from '../patients/Patient360Modal';
import { BottomSheet } from '../layout/BottomSheet';
import type { AppTab, PharmacyItem } from '../../types/dental';

interface GlobalSearchBarProps {
  onSelectPatient?: (patientId: string) => void;
  onSelectMedicine?: () => void;
}

interface PaletteItem {
  id: string;
  group: 'Actions & Navigation' | 'Patients' | 'Visits' | 'Medicines' | 'Clinical Logs';
  title: string;
  subtitle: string;
  badge: string;
  badgeClass: string;
  icon: React.FC<{ className?: string }>;
  onSelect: () => void;
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  onSelectPatient,
  onSelectMedicine,
}) => {
  const patients = useDentalStore((s) => s.patients);
  const appointments = useDentalStore((s) => s.appointments);
  const pharmacy = useDentalStore((s) => s.pharmacy);
  const setActivePatient = useDentalStore((s) => s.setActivePatient);
  const setActiveTab = useDentalStore((s) => s.setActiveTab);
  const openPatientIn3D = useDentalStore((s) => s.openPatientIn3D);
  const openQuickLog = useDentalStore((s) => s.openQuickLog);
  const openPhotoSheet = useDentalStore((s) => s.openPhotoSheet);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalPatientId, setModalPatientId] = useState<string | null>(null);
  const [selectedMed, setSelectedMed] = useState<PharmacyItem | null>(null);
  const paletteInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setActiveIndex(0);
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => paletteInputRef.current?.focus(), 20);
    }
  }, [open]);

  const q = query.trim().toLowerCase();

  const items = useMemo<PaletteItem[]>(() => {
    const list: PaletteItem[] = [];

    const navCommands: Array<{
      id: string;
      title: string;
      subtitle: string;
      badge: string;
      icon: React.FC<{ className?: string }>;
      run: () => void;
    }> = [
      {
        id: 'act-quicklog',
        title: 'New Clinical Log / Rx / Finding',
        subtitle: 'Open Express Clinical Logger',
        badge: 'Action',
        icon: ClipboardPlus,
        run: () => openQuickLog(),
      },
      {
        id: 'act-photo',
        title: 'Open Clinical Photo Studio',
        subtitle: 'Capture or view patient intraoral / extraoral photos',
        badge: 'Action',
        icon: Camera,
        run: () => openPhotoSheet(),
      },
      {
        id: 'nav-dashboard',
        title: 'Go to Today Cockpit & Specialized Dept Dash',
        subtitle: 'Doctor / Nurse command overview',
        badge: 'Route',
        icon: LayoutDashboard,
        run: () => setActiveTab('dashboard' as AppTab),
      },
      {
        id: 'nav-schedule',
        title: 'Go to Chair Schedule',
        subtitle: 'Day / Week / Month swimlanes & bookings',
        badge: 'Route',
        icon: CalendarDays,
        run: () => setActiveTab('schedule'),
      },
      {
        id: 'nav-chart',
        title: 'Go to 3D Dental Chart',
        subtitle: 'Interactive 32-tooth WebGL odontogram',
        badge: 'Route',
        icon: Box,
        run: () => setActiveTab('chart'),
      },
      {
        id: 'nav-patients',
        title: 'Go to Patients & Meds',
        subtitle: 'Master patient index & Kurato regimens',
        badge: 'Route',
        icon: Users,
        run: () => setActiveTab('patients'),
      },
      {
        id: 'nav-clinic',
        title: 'Go to Clinical Departments',
        subtitle: 'Endo, OMFS, Prostho, Perio, Ortho & Readiness',
        badge: 'Route',
        icon: Stethoscope,
        run: () => setActiveTab('clinic'),
      },
      {
        id: 'nav-lab',
        title: 'Go to Laboratory & Sample Stickers',
        subtitle: 'Digital lab orders, sample stickers & readings',
        badge: 'Route',
        icon: FlaskConical,
        run: () => setActiveTab('lab'),
      },
      {
        id: 'nav-pharmacy',
        title: 'Go to Pharmacy POS & Queue',
        subtitle: '4-Lane Rx board, Register POS & FEFO stock',
        badge: 'Route',
        icon: Pill,
        run: () => setActiveTab('pharmacy'),
      },
      {
        id: 'nav-portal',
        title: 'Go to Patient Portal',
        subtitle: 'Vitals, Door QR check-in, Visits, Meds & Labs',
        badge: 'Route',
        icon: UserCheck,
        run: () => setActiveTab('portal'),
      },
    ];

    for (const cmd of navCommands) {
      if (!q || cmd.title.toLowerCase().includes(q) || cmd.subtitle.toLowerCase().includes(q)) {
        list.push({
          id: cmd.id,
          group: 'Actions & Navigation',
          title: cmd.title,
          subtitle: cmd.subtitle,
          badge: cmd.badge,
          badgeClass:
            cmd.badge === 'Action'
              ? 'bg-[var(--os-coral-soft)] text-[var(--os-coral)]'
              : 'bg-[var(--os-card-2)] text-[var(--os-ink-soft)]',
          icon: cmd.icon,
          onSelect: () => {
            setOpen(false);
            cmd.run();
          },
        });
      }
    }

    const matchedPatients = (q
      ? patients.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            (p.cid ?? '').toLowerCase().includes(q) ||
            p.serviceNo.toLowerCase().includes(q) ||
            p.phone.toLowerCase().includes(q) ||
            p.unit.toLowerCase().includes(q)
        )
      : patients
    ).slice(0, q ? 5 : 3);

    for (const p of matchedPatients) {
      list.push({
        id: `pat-${p.id}`,
        group: 'Patients',
        title: `${p.rank ? `${p.rank} ` : ''}${p.name}`,
        subtitle: `CID: ${p.cid} • ${p.phone} • ${p.readinessClass}`,
        badge: 'Patient 360',
        badgeClass: 'bg-[#e0f2fe] text-[#075985]',
        icon: User,
        onSelect: () => {
          setActivePatient(p.id);
          setModalPatientId(p.id);
          setOpen(false);
        },
      });
    }

    if (q) {
      const matchedApts = appointments
        .filter((a) => {
          const pat = patients.find((p) => p.id === a.patientId);
          return (
            a.procedure.toLowerCase().includes(q) ||
            a.officer.toLowerCase().includes(q) ||
            a.date.includes(q) ||
            (pat?.name.toLowerCase().includes(q) ?? false)
          );
        })
        .slice(0, 4);

      for (const a of matchedApts) {
        const pat = patients.find((p) => p.id === a.patientId);
        list.push({
          id: `apt-${a.id}`,
          group: 'Visits',
          title: `${a.date} ${a.time} — ${pat ? pat.name : 'Patient'}`,
          subtitle: `${a.procedure} • ${a.chair} • ${a.status}`,
          badge: 'Schedule',
          badgeClass: 'bg-[#fef3c7] text-[#92400e]',
          icon: CalendarDays,
          onSelect: () => {
            setOpen(false);
            setActiveTab('schedule');
          },
        });
      }
    }

    const matchedMeds = (q
      ? pharmacy.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.genericName.toLowerCase().includes(q) ||
            m.batchNo.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q)
        )
      : pharmacy
    ).slice(0, q ? 4 : 2);

    for (const m of matchedMeds) {
      list.push({
        id: `med-${m.id}`,
        group: 'Medicines',
        title: m.name,
        subtitle: `${m.genericName} • Stock: ${m.stock} ${m.unit} • Exp: ${m.expiry}`,
        badge: 'Pharmacy',
        badgeClass: 'bg-[#dcfce7] text-[#166534]',
        icon: Pill,
        onSelect: () => {
          setSelectedMed(m);
          setOpen(false);
        },
      });
    }

    if (q) {
      let logCount = 0;
      for (const p of patients) {
        for (const log of Object.values(p.teeth).flatMap((t) => t.logs)) {
          if (
            log.title.toLowerCase().includes(q) ||
            log.details.toLowerCase().includes(q) ||
            String(log.toothFdi).includes(q)
          ) {
            list.push({
              id: `log-${log.id}`,
              group: 'Clinical Logs',
              title: `Tooth #${log.toothFdi}: ${log.title}`,
              subtitle: `${p.rank ? `${p.rank} ` : ''}${p.name} • ${log.kind.toUpperCase()} • ${log.timestamp}`,
              badge: '3D Log',
              badgeClass: 'bg-[#fef3c7] text-[#92400e]',
              icon: FileText,
              onSelect: () => {
                setActivePatient(p.id);
                setModalPatientId(p.id);
                setOpen(false);
              },
            });
            logCount++;
          }
          if (logCount >= 4) break;
        }
        if (logCount >= 4) break;
      }
    }

    return list;
  }, [q, patients, appointments, pharmacy, openQuickLog, openPhotoSheet, setActiveTab, setActivePatient]);

  const handlePaletteKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      items[activeIndex].onSelect();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
    }
  };

  return (
    <div className="relative flex-1 max-w-md">
      <button
        type="button"
        onClick={() => {
          setActiveIndex(0);
          setOpen(true);
        }}
        className="w-full pl-8 pr-12 py-1.5 rounded-full bg-[var(--os-panel)] border border-[var(--os-line)] text-left text-xs text-[var(--os-ink-soft)] hover:border-[var(--os-ink)] shadow-[var(--os-shadow)] transition relative cursor-pointer truncate"
      >
        <Search className="w-3.5 h-3.5 text-[var(--os-ink-soft)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <span>{query || 'Search patients, visits, medicines, commands…'}</span>
        <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md bg-[var(--os-card-2)] border border-[var(--os-line)] text-[9px] font-bold text-[var(--os-ink-soft)] absolute right-2 top-1/2 -translate-y-1/2">
          ⌘K
        </kbd>
      </button>

      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Global Command Palette"
            className="fixed inset-0 z-[100] modal-backdrop flex items-start justify-center pt-[10vh] px-3"
            onClick={() => setOpen(false)}
          >
            <div
              className="w-full max-w-xl modal-surface rounded-3xl overflow-hidden os-page-enter"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2 px-4 py-3 border-b border-[var(--os-line)]">
                <Search className="w-4 h-4 text-[var(--os-coral)] shrink-0" />
                <input
                  ref={paletteInputRef}
                  type="text"
                  value={query}
                  onKeyDown={handlePaletteKeyDown}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(0);
                  }}
                  placeholder="Type a patient, CID, medicine, visit, or command…"
                  className="flex-1 bg-transparent text-sm font-medium text-[var(--os-ink)] placeholder:text-[var(--os-ink-soft)] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="p-1 rounded-lg hover:bg-[var(--os-card-2)] text-[var(--os-ink-soft)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <kbd className="px-1.5 py-0.5 rounded bg-[var(--os-card-2)] border border-[var(--os-line)] text-[10px] font-bold text-[var(--os-ink-soft)]">
                  ESC
                </kbd>
              </div>

              <div className="max-h-[58vh] overflow-y-auto p-2 space-y-1">
                {items.length === 0 ? (
                  <p className="text-xs text-[var(--os-ink-soft)] text-center py-8">
                    No commands, patients, visits, or medicines matching &ldquo;{query}&rdquo;
                  </p>
                ) : (
                  items.map((item, idx) => {
                    const Icon = item.icon;
                    const active = idx === activeIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={item.onSelect}
                        className={`w-full px-3 py-2 rounded-2xl text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                          active ? 'bg-[var(--os-card-2)] ring-1 ring-[var(--os-line-2)]' : 'hover:bg-[var(--os-card-2)]'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-7 h-7 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] flex items-center justify-center shrink-0">
                            <Icon className="w-3.5 h-3.5 text-[var(--os-ink)]" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[var(--os-ink)] truncate">{item.title}</p>
                            <p className="text-[10px] text-[var(--os-ink-soft)] truncate">{item.subtitle}</p>
                          </div>
                        </div>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 ${item.badgeClass}`}>
                          {item.badge}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="px-4 py-2 border-t border-[var(--os-line)] bg-[var(--os-card-2)] flex items-center justify-between text-[10px] text-[var(--os-ink-soft)]">
                <span>↑↓ Navigate · ↵ Open · Esc Close</span>
                <span className="font-semibold">{items.length} results</span>
              </div>
            </div>
          </div>,
          document.body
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
                <p className="text-base font-extrabold text-[#166534]">
                  {selectedMed.stock} {selectedMed.unit}
                </p>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">FEFO Batch</p>
                <p className="font-mono font-bold text-[var(--os-ink)]">{selectedMed.batchNo}</p>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">Expiry Date</p>
                <p className="font-mono font-bold text-[#92400e]">{selectedMed.expiry}</p>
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
