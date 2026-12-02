import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { FileCheck2, FileText, Pill, Printer, Shield, X } from 'lucide-react';
import type { Patient } from '../../types/dental';
import { STATUS_CONFIG, TEETH_BY_FDI } from '../../data/teethMetadata';
import { getTodayISO } from '../../data/seedData';
import { useDentalStore } from '../../store/useDentalStore';

export type PrintDocType = 'report' | 'rx' | 'tx' | 'form';

interface PrintCenterSheetProps {
  open: boolean;
  onClose: () => void;
  patient: Patient;
  initialDoc?: PrintDocType;
}

export const PrintCenterSheet: React.FC<PrintCenterSheetProps> = ({
  open,
  onClose,
  patient,
  initialDoc = 'report',
}) => {
  const [docType, setDocType] = useState<PrintDocType>(initialDoc);
  const [rangeMode, setRangeMode] = useState<'all' | '2026' | '2025' | 'custom'>('all');
  const [fromDate, setFromDate] = useState('2025-01-01');
  const [toDate, setToDate] = useState(getTodayISO());
  const labOrders = useDentalStore((s) => s.labOrders);

  if (!open) return null;

  const inRange = (dateStr?: string) => {
    if (!dateStr || rangeMode === 'all') return true;
    const d = dateStr.slice(0, 10);
    if (rangeMode === '2026') return d.startsWith('2026');
    if (rangeMode === '2025') return d.startsWith('2025');
    return (!fromDate || d >= fromDate) && (!toDate || d <= toDate);
  };

  const rangeLabel =
    rangeMode === 'all'
      ? 'All History'
      : rangeMode === '2026'
      ? 'Year 2026'
      : rangeMode === '2025'
      ? 'Year 2025'
      : `${fromDate} to ${toDate}`;

  const today = getTodayISO();
  const findings = Object.values(patient.teeth).filter((t) => t.status !== 'healthy');
  const allLogs = Object.values(patient.teeth)
    .flatMap((t) => t.logs)
    .filter((l) => inRange(l.timestamp))
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  const filteredSoap = patient.soapNotes.filter((s) => inRange(s.date));
  const filteredSpec = (patient.specialtyRecords ?? []).filter((sr) => inRange(sr.date));
  const filteredRx = patient.prescriptions.filter((rx) => inRange(rx.date));
  const filteredRad = patient.radiographs.filter((r) => inRange(r.date));
  const filteredLabs = labOrders
    .filter((o) => o.patientId === patient.id && inRange(o.orderedAt))
    .sort((a, b) => b.orderedAt.localeCompare(a.orderedAt));

  const docTitleMap: Record<PrintDocType, string> = {
    report: 'COMPREHENSIVE DENTAL CLINICAL REPORT',
    rx: 'OFFICIAL DENTAL PRESCRIPTION (Rx)',
    tx: 'TREATMENT SUMMARY & INFORMED CONSENT (Tx)',
    form: 'PATIENT REGISTRATION & CLINICAL INTAKE FORM',
  };

  const documentPaper = (
    <div className="bg-white text-slate-900 p-6 sm:p-8 max-w-[210mm] mx-auto space-y-5 text-xs leading-relaxed">
      {/* Official Hospital Letterhead */}
      <div className="border-b-2 border-slate-900 pb-3 flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold tracking-widest uppercase text-amber-700">
                  Kingdom of Bhutan • Ministry of Defence Medical Services
                </p>
                <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                  ROYAL BHUTAN ARMY DENTAL HOSPITAL
                </h1>
                <p className="text-[11px] text-slate-600">
                  Lungtenphu, Thimphu • Public & Military Dental Care • Tel: +975 2 322 000
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[10px] font-mono text-slate-500">REF: RBA-DH-{patient.id.toUpperCase()}</p>
                <p className="text-[11px] font-bold text-slate-800">Date: {today}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded border border-slate-400 text-[9px] font-bold uppercase">
                  {patient.category ?? 'RBA Personnel'}
                </span>
              </div>
            </div>

            {/* Document Title */}
            <div className="text-center py-1 bg-slate-100 border border-slate-300 rounded font-extrabold tracking-wider text-xs text-slate-900">
              {docTitleMap[docType]} — Period: {rangeLabel}
            </div>

            {/* Patient Demographics Box */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 border border-slate-300 rounded p-3 bg-slate-50/70">
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-500 block">
                  Patient Name
                </span>
                <span className="font-bold text-slate-900">
                  {patient.rank ? `${patient.rank} ` : ''}
                  {patient.name}
                </span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-500 block">
                  Bhutan CID
                </span>
                <span className="font-mono font-bold text-slate-900">{patient.cid}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-500 block">
                  Phone / Contact
                </span>
                <span className="font-mono text-slate-900">{patient.phone}</span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-500 block">
                  ID / Category
                </span>
                <span className="text-slate-900">
                  {patient.category === 'Public' ? 'Civilian Public' : patient.serviceNo}
                </span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-500 block">
                  Age / Gender / Blood
                </span>
                <span className="text-slate-900">
                  {patient.age} yrs / {patient.gender} / {patient.bloodGroup}
                </span>
              </div>
              <div>
                <span className="text-[9px] uppercase font-bold text-slate-500 block">
                  Allergies & Alerts
                </span>
                <span className="font-bold text-rose-700">
                  {patient.allergies.length > 0 ? patient.allergies.join(', ') : 'NKDA (None)'}
                </span>
              </div>
            </div>

            {/* 1. CLINICAL REPORT */}
            {docType === 'report' && (
              <div className="space-y-4">
                <div>
                  <h2 className="font-bold text-xs uppercase tracking-wider border-b border-slate-300 pb-1 mb-2 text-slate-800">
                    1. 3D Odontogram Findings ({findings.length})
                  </h2>
                  {findings.length === 0 ? (
                    <p className="text-slate-600 italic">All 32 teeth clinically sound.</p>
                  ) : (
                    <table className="w-full border-collapse border border-slate-300 text-[11px]">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-300 px-2 py-1 text-left">FDI #</th>
                          <th className="border border-slate-300 px-2 py-1 text-left">Tooth Name</th>
                          <th className="border border-slate-300 px-2 py-1 text-left">Status</th>
                          <th className="border border-slate-300 px-2 py-1 text-left">Surfaces</th>
                        </tr>
                      </thead>
                      <tbody>
                        {findings.map((f) => (
                          <tr key={f.fdi}>
                            <td className="border border-slate-300 px-2 py-1 font-mono font-bold">
                              #{f.fdi}
                            </td>
                            <td className="border border-slate-300 px-2 py-1">
                              {TEETH_BY_FDI[f.fdi]?.name}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 font-semibold">
                              {STATUS_CONFIG[f.status].label}
                            </td>
                            <td className="border border-slate-300 px-2 py-1 font-mono">
                              {f.surfaces?.join('') || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>

                <div>
                  <h2 className="font-bold text-xs uppercase tracking-wider border-b border-slate-300 pb-1 mb-2 text-slate-800">
                    2. Clinical & Operative History ({allLogs.length})
                  </h2>
                  {allLogs.length === 0 ? (
                    <p className="text-slate-600 italic">No operative entries recorded.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {allLogs.map((l) => (
                        <div key={l.id} className="border border-slate-200 rounded p-2">
                          <div className="flex justify-between font-bold text-[11px]">
                            <span>
                              Tooth #{l.toothFdi} • [{l.kind.toUpperCase()}] {l.title}
                            </span>
                            <span className="font-mono text-slate-500">{l.timestamp}</span>
                          </div>
                          <p className="text-[11px] text-slate-700">{l.details}</p>
                          <p className="text-[10px] text-slate-500">Attending: {l.clinician}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h2 className="font-bold text-xs uppercase tracking-wider border-b border-slate-300 pb-1 mb-2 text-slate-800">
                    3. SOAP Notes &amp; Specialty Records ({filteredSoap.length + filteredSpec.length})
                  </h2>
                  {filteredSoap.length + filteredSpec.length === 0 ? (
                    <p className="text-slate-600 italic">No SOAP or specialty records in selected range.</p>
                  ) : (
                    <div className="space-y-1.5 text-[11px]">
                      {filteredSpec.map((sr) => (
                        <div key={sr.id} className="border border-slate-200 rounded p-2">
                          <div className="flex justify-between font-bold">
                            <span>{sr.department}{sr.toothFdi ? ` (#${sr.toothFdi})` : ''}</span>
                            <span className="font-mono text-slate-500">{sr.date}</span>
                          </div>
                          <p>{sr.summary}</p>
                        </div>
                      ))}
                      {filteredSoap.map((s) => (
                        <div key={s.id} className="border border-slate-200 rounded p-2">
                          <div className="flex justify-between font-bold">
                            <span>SOAP Note ({s.clinician})</span>
                            <span className="font-mono text-slate-500">{s.date}</span>
                          </div>
                          <p><strong>S:</strong> {s.subjective} | <strong>A:</strong> {s.assessment} | <strong>P:</strong> {s.plan}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h2 className="font-bold text-xs uppercase tracking-wider border-b border-slate-300 pb-1 mb-2 text-slate-800">
                    4. Laboratory &amp; Diagnostic Reports ({filteredLabs.length})
                  </h2>
                  {filteredLabs.length === 0 ? (
                    <p className="text-slate-600 italic">No lab reports in selected range.</p>
                  ) : (
                    <div className="space-y-1.5 text-[11px]">
                      {filteredLabs.map((ord) => (
                        <div key={ord.id} className="border border-slate-300 rounded p-2 space-y-1">
                          <div className="flex justify-between font-bold">
                            <span>{ord.sampleId} • {ord.tests.join(', ')}</span>
                            <span className="font-mono text-slate-600">{ord.orderedAt} ({ord.status})</span>
                          </div>
                          {ord.readings.length > 0 && (
                            <p className="text-[10px]">
                              {ord.readings.map((r) => `${r.parameter}: ${r.value} ${r.unit} [${r.flag}]`).join(' · ')}
                            </p>
                          )}
                          {ord.doctorNotes && <p className="text-[10px] text-emerald-800">Verified: {ord.doctorNotes}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <h2 className="font-bold text-xs uppercase tracking-wider border-b border-slate-300 pb-1 mb-2 text-slate-800">
                    5. Prescriptions ({filteredRx.length}) &amp; Radiographs ({filteredRad.length})
                  </h2>
                  {filteredRx.length === 0 && filteredRad.length === 0 ? (
                    <p className="text-slate-600 italic">No prescriptions or imaging in selected range.</p>
                  ) : (
                    <div className="space-y-1 text-[11px]">
                      {filteredRx.map((rx) => (
                        <p key={rx.id}>
                          <strong>Rx ({rx.date}):</strong> {rx.medication} — {rx.dosage}, {rx.frequency} × {rx.duration} ({rx.instructions})
                        </p>
                      ))}
                      {filteredRad.map((rad) => (
                        <p key={rad.id}>
                          <strong>Imaging ({rad.date}):</strong> {rad.type} — {rad.findings}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. OFFICIAL PRESCRIPTION (Rx) */}
            {docType === 'rx' && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-serif font-bold text-slate-900">℞</span>
                  <span className="text-xs font-bold uppercase text-slate-600">
                    Prescribed Medications — Dispense at RBA Dental Pharmacy
                  </span>
                </div>

                {patient.prescriptions.length === 0 ? (
                  <p className="text-slate-600 italic py-4 border border-dashed border-slate-300 rounded text-center">
                    No active prescriptions on file for this patient.
                  </p>
                ) : (
                  <table className="w-full border-collapse border border-slate-300 text-[11px]">
                    <thead>
                      <tr className="bg-slate-100">
                        <th className="border border-slate-300 px-2 py-1.5 text-left">#</th>
                        <th className="border border-slate-300 px-2 py-1.5 text-left">Medication</th>
                        <th className="border border-slate-300 px-2 py-1.5 text-left">Dosage & Freq</th>
                        <th className="border border-slate-300 px-2 py-1.5 text-left">Duration</th>
                        <th className="border border-slate-300 px-2 py-1.5 text-left">Instructions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patient.prescriptions.map((rx, idx) => (
                        <tr key={rx.id}>
                          <td className="border border-slate-300 px-2 py-1.5 font-bold">{idx + 1}</td>
                          <td className="border border-slate-300 px-2 py-1.5 font-bold">
                            {rx.medication}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5">
                            {rx.dosage} • {rx.frequency}
                          </td>
                          <td className="border border-slate-300 px-2 py-1.5">{rx.duration}</td>
                          <td className="border border-slate-300 px-2 py-1.5">{rx.instructions}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            )}

            {/* 3. TREATMENT SUMMARY & CONSENT (Tx) */}
            {docType === 'tx' && (
              <div className="space-y-4">
                <div>
                  <h2 className="font-bold text-xs uppercase tracking-wider border-b border-slate-300 pb-1 mb-2">
                    Proposed / Completed Treatment Procedures
                  </h2>
                  <ul className="list-disc pl-5 space-y-1 text-[11px]">
                    {findings.map((f) => (
                      <li key={f.fdi}>
                        <strong>Tooth #{f.fdi}</strong> ({TEETH_BY_FDI[f.fdi]?.name}) —{' '}
                        {STATUS_CONFIG[f.status].label}
                      </li>
                    ))}
                    {(patient.specialtyRecords ?? []).map((sr) => (
                      <li key={sr.id}>
                        <strong>{sr.department}</strong>
                        {sr.toothFdi ? ` (#${sr.toothFdi})` : ''}: {sr.summary}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3 border border-slate-300 rounded bg-slate-50 text-[11px] space-y-1">
                  <p className="font-bold uppercase text-slate-800">Informed Consent Statement</p>
                  <p>
                    I hereby authorize the Dental Officers of the Royal Bhutan Army Dental Hospital
                    to perform the above diagnostic, operative, surgical, or orthodontic procedures.
                    The risks, benefits, alternatives, and post-operative Dos & Don'ts have been
                    explained to me clearly.
                  </p>
                </div>
              </div>
            )}

            {/* 4. PATIENT REGISTRATION & CLINICAL INTAKE FORM */}
            {docType === 'form' && (
              <div className="space-y-3 text-[11px]">
                <div className="grid grid-cols-2 gap-3">
                  <div className="border border-slate-300 rounded p-2.5 space-y-1.5">
                    <p className="font-bold uppercase text-[10px] text-slate-700">
                      Medical History Checklist
                    </p>
                    <p>Systemic Conditions: {patient.systemicConditions.join(', ') || 'None'}</p>
                    <p>Known Drug Allergies: {patient.allergies.join(', ') || 'None'}</p>
                    <p>Address / Unit: {patient.unit}</p>
                  </div>
                  <div className="border border-slate-300 rounded p-2.5 space-y-2">
                    <p className="font-bold uppercase text-[10px] text-slate-700">
                      Triage Vitals (Nurse Entry)
                    </p>
                    <p>BP: ________ / ________ mmHg &nbsp;&nbsp; Pulse: ________ bpm</p>
                    <p>Temp: ________ °C &nbsp;&nbsp; Pain (0–10): ________ / 10</p>
                  </div>
                </div>
                <div className="border border-slate-300 rounded p-2.5 h-20">
                  <p className="font-bold uppercase text-[10px] text-slate-700">
                    Chief Complaint & Clinical Examination Notes:
                  </p>
                </div>
              </div>
            )}

            {/* Official Signature & Stamp Footer */}
            <div className="pt-6 border-t border-slate-300 grid grid-cols-2 gap-8 text-[11px]">
              <div>
                <div className="h-10 border-b border-slate-400 mb-1" />
                <p className="font-bold text-slate-800">Patient / Guardian Signature</p>
                <p className="text-[10px] text-slate-500">CID: {patient.cid}</p>
              </div>
              <div className="text-right">
                <div className="h-10 border-b border-slate-400 mb-1" />
                <p className="font-bold text-slate-800">Attending Dental Officer</p>
                <p className="text-[10px] text-slate-500">
                  Royal Bhutan Army Dental Hospital • Official Stamp
                </p>
              </div>
            </div>
          </div>
  );

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[90] modal-backdrop flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
        onClick={onClose}
      >
      <div
        className="w-full max-w-3xl modal-surface rounded-3xl overflow-hidden flex flex-col max-h-[92dvh] animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-sky-400 via-indigo-500 to-emerald-400 shrink-0" />
        {/* Top Toolbar */}
        <div className="shrink-0 px-4 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'report', label: 'Clinical Report', icon: FileText },
              { id: 'rx', label: 'Prescription (Rx)', icon: Pill },
              { id: 'tx', label: 'Tx & Consent', icon: FileCheck2 },
              { id: 'form', label: 'Patient Form', icon: Shield },
            ].map((t) => {
              const Icon = t.icon;
              const active = docType === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDocType(t.id as PrintDocType)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 shrink-0 transition ${
                    active
                      ? 'gemini-btn'
                      : 'bg-white/8 text-slate-300 hover:text-white border border-white/10'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(['all', '2026', '2025', 'custom'] as const).map((rm) => (
              <button
                key={rm}
                type="button"
                onClick={() => setRangeMode(rm)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                  rangeMode === rm ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-slate-200'
                }`}
              >
                {rm === 'all' ? 'All History' : rm === 'custom' ? 'Date Range' : rm}
              </button>
            ))}
            {rangeMode === 'custom' && (
              <div className="flex items-center gap-1 text-[10px]">
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="px-1.5 py-0.5 rounded bg-white text-slate-900 font-mono"
                />
                <span className="text-slate-300">→</span>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="px-1.5 py-0.5 rounded bg-white text-slate-900 font-mono"
                />
              </div>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3.5 py-1.5 rounded-xl gemini-gold-btn font-bold text-xs flex items-center gap-1.5 active:scale-95 transition"
            >
              <Printer className="w-4 h-4" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Print Center"
              className="p-1.5 rounded-full bg-white/10 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* A4 White Paper Preview */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-6 bg-slate-900/50">
          <div className="rounded-xl shadow-2xl overflow-hidden max-w-[210mm] mx-auto">
            {documentPaper}
          </div>
        </div>
      </div>

      {/* Dedicated Top-Level Print Portal (Zero Transform / Zero Clipping) */}
      </div>
      <div className="print-only-root">{documentPaper}</div>
    </>,
    document.body
  );
};
