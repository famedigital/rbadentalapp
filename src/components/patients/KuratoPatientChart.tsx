import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Box,
  CalendarDays,
  Check,
  Edit3,
  FileText,
  FlaskConical,
  MessageCircle,
  Pill,
  Printer,
  ShieldCheck,
  User,
} from 'lucide-react';
import type { Patient, ReadinessClass } from '../../types/dental';
import { useDentalStore } from '../../store/useDentalStore';
import { buildWhatsAppUrl, formatPatientWhatsAppReport } from '../../data/clinicalProtocols';
import { EditableSoapNoteCard, EditableToothLogCard } from './ClinicalRecordEditors';
import { MedicationsPanel } from './MedicationsPanel';
import { PatientLabHistoryPanel } from '../lab/LabReportModal';
import { PrintCenterSheet } from '../print/PrintCenterSheet';

export type KuratoTab = 'dynamics' | 'visits' | 'medications' | 'labs' | 'biodata';

interface KuratoPatientChartProps {
  patient: Patient;
  initialTab?: KuratoTab;
  startInEdit?: boolean;
}

export const KuratoPatientChart: React.FC<KuratoPatientChartProps> = ({
  patient,
  initialTab = 'dynamics',
  startInEdit = false,
}) => {
  const appointments = useDentalStore((s) => s.appointments);
  const labOrders = useDentalStore((s) => s.labOrders);
  const updateReadinessClass = useDentalStore((s) => s.updateReadinessClass);
  const updatePatient = useDentalStore((s) => s.updatePatient);
  const openPatientIn3D = useDentalStore((s) => s.openPatientIn3D);

  const [tab, setTab] = useState<KuratoTab>(startInEdit ? 'biodata' : initialTab);
  const [dynamicsFilter, setDynamicsFilter] = useState<'all' | 'tooth' | 'soap' | 'spec'>('all');
  const [viewLayout, setViewLayout] = useState<'timeline' | 'list'>('timeline');
  const [printOpen, setPrintOpen] = useState(false);

  const [editOpen, setEditOpen] = useState(startInEdit);
  const [editForm, setEditForm] = useState({
    name: patient.name,
    rank: patient.rank,
    cid: patient.cid,
    serviceNo: patient.serviceNo,
    phone: patient.phone,
    unit: patient.unit,
    age: String(patient.age),
    bloodGroup: patient.bloodGroup,
    allergiesText: patient.allergies.join(', '),
  });

  const allToothLogs = useMemo(
    () =>
      Object.values(patient.teeth)
        .flatMap((t) => t.logs)
        .sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
    [patient]
  );

  const patientAppointments = useMemo(
    () =>
      appointments
        .filter((a) => a.patientId === patient.id && a.status !== 'cancelled')
        .sort((a, b) => a.date.localeCompare(b.date)),
    [appointments, patient.id]
  );

  const patientLabs = useMemo(
    () => labOrders.filter((o) => o.patientId === patient.id),
    [labOrders, patient.id]
  );

  const findingsCount = Object.values(patient.teeth).filter((t) => t.status !== 'healthy').length;

  const waMessage = formatPatientWhatsAppReport({
    rank: patient.rank,
    name: patient.name,
    serviceNo: patient.serviceNo,
    readinessClass: patient.readinessClass,
    findingsCount,
    prescriptions: patient.prescriptions.map(
      (r) => `${r.medication} (${r.dosage}, ${r.frequency} x ${r.duration})`
    ),
    nextAppointment: patientAppointments[0]
      ? `${patientAppointments[0].date} at ${patientAppointments[0].time}`
      : undefined,
  });

  const navItems: Array<{
    id: KuratoTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'dynamics', label: 'Treatment dynamics', icon: Activity },
    { id: 'visits', label: 'Visits', icon: CalendarDays, badge: patientAppointments.length },
    { id: 'medications', label: 'Medications', icon: Pill, badge: patient.prescriptions.length },
    { id: 'labs', label: 'Labs & Imaging', icon: FlaskConical, badge: patientLabs.length },
    { id: 'biodata', label: 'Bio-Data & Print', icon: User },
  ];

  const handleSaveBio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm.name.trim()) return;
    updatePatient(patient.id, {
      name: editForm.name.trim(),
      rank: editForm.rank.trim(),
      cid: editForm.cid.trim(),
      serviceNo: editForm.serviceNo.trim(),
      phone: editForm.phone.trim(),
      unit: editForm.unit.trim(),
      age: Number(editForm.age) || patient.age,
      bloodGroup: editForm.bloodGroup,
      allergies: editForm.allergiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setEditOpen(false);
  };

  return (
    <div
      className="rounded-3xl p-4 sm:p-5 space-y-4 border border-black/8 shadow-[var(--os-shadow)]"
      style={{ background: '#E2E1DC' }}
    >
      {/* Kurato Top Bar: Patient Header + Expanding Icon-to-Pill Navigation */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
        <div className="rounded-2xl px-4 py-3 flex items-center justify-between gap-3 flex-wrap" style={{ background: '#F1F0EC' }}>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-extrabold"
                style={{ background: '#EAFA4F', color: '#212120' }}
              >
                Open
              </span>
              <h2 className="text-lg font-extrabold text-[#212120] truncate">
                {patient.rank ? `${patient.rank} ` : ''}{patient.name}
              </h2>
              {patient.allergies.length > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#fee2e2] text-[#991b1b] text-xs font-bold inline-flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {patient.allergies.join(', ')}
                </span>
              )}
            </div>
            <p className="text-xs text-[#5f5e58] mt-0.5 font-medium">
              {patient.age}y / {patient.gender} · Blood {patient.bloodGroup} · CID {patient.cid} · {patient.phone}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => openPatientIn3D(patient.id)}
              className="px-3.5 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition hover:brightness-110"
              style={{ background: '#212120', color: '#ffffff' }}
            >
              <Box className="w-3.5 h-3.5" />
              3D Chart
            </button>
            <button
              type="button"
              onClick={() => setPrintOpen(true)}
              className="px-3.5 py-2 rounded-full text-xs font-bold bg-white text-[#212120] border border-black/10 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>
          </div>
        </div>

        {/* Kurato Expanding Icon-to-Pill Navigation */}
        <nav
          aria-label="Patient Chart Sections"
          className="flex items-center gap-1.5 p-1.5 rounded-full self-start xl:self-auto overflow-x-auto no-scrollbar"
          style={{ background: '#D5D4CE' }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.label}
                onClick={() => setTab(item.id)}
                className={`h-10 rounded-full flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shrink-0 ${
                  active
                    ? 'bg-white text-[#212120] px-4 shadow-sm font-extrabold text-sm'
                    : 'w-10 text-[#4f4e48] hover:bg-white/60 hover:text-[#212120]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {active && <span>{item.label}</span>}
                {active && item.badge !== undefined && (
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[11px] font-extrabold"
                    style={{ background: '#EAFA4F', color: '#212120' }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* TAB 1: KURATO TREATMENT DYNAMICS */}
      {tab === 'dynamics' && (
        <div className="space-y-4 os-page-enter">
          {/* 4 Kurato Bento KPI Cards (1 highlighted in Electric Lime #EAFA4F) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-3xl p-4" style={{ background: '#F1F0EC' }}>
              <p className="text-xs font-bold text-[#6B6A64]">Dental Findings</p>
              <p className="text-2xl font-extrabold text-[#212120] mt-1 tabular-nums">{findingsCount} teeth</p>
              <p className="text-xs text-[#6B6A64] mt-0.5">Recorded on 3D chart</p>
            </div>
            <div className="rounded-3xl p-4" style={{ background: '#F1F0EC' }}>
              <p className="text-xs font-bold text-[#6B6A64]">Clinical Entries</p>
              <p className="text-2xl font-extrabold text-[#212120] mt-1 tabular-nums">
                {allToothLogs.length + patient.soapNotes.length}
              </p>
              <p className="text-xs text-[#6B6A64] mt-0.5">Tooth logs &amp; SOAP</p>
            </div>
            <div className="rounded-3xl p-4" style={{ background: '#EAFA4F' }}>
              <p className="text-xs font-bold text-[#212120]/75">Active Medicines</p>
              <p className="text-2xl font-extrabold text-[#212120] mt-1 tabular-nums">
                {patient.prescriptions.length} Rx
              </p>
              <p className="text-xs font-bold text-[#212120]/80 mt-0.5">Click Meds tab for 4-slot</p>
            </div>
            <div className="rounded-3xl p-4" style={{ background: '#F1F0EC' }}>
              <p className="text-xs font-bold text-[#6B6A64]">Readiness Class</p>
              <p className="text-2xl font-extrabold text-[#212120] mt-1">{patient.readinessClass}</p>
              <p className="text-xs text-[#3B7A4A] font-bold mt-0.5">Last visit {patient.lastVisit}</p>
            </div>
          </div>

          {/* Kurato Filter Chips + Timeline/List Toggle */}
          <div className="rounded-3xl p-4 sm:p-5 space-y-4" style={{ background: '#F1F0EC' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all' as const, label: 'All Dynamics' },
                  { id: 'tooth' as const, label: `3D Tooth Logs (${allToothLogs.length})` },
                  { id: 'soap' as const, label: `SOAP / Tx (${patient.soapNotes.length})` },
                  { id: 'spec' as const, label: `Specialty (${(patient.specialtyRecords ?? []).length})` },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setDynamicsFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                      dynamicsFilter === f.id
                        ? 'bg-[#212120] text-white'
                        : 'bg-[#E6E5E0] text-[#4f4e48] hover:text-[#212120]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 p-1 rounded-full" style={{ background: '#E6E5E0' }}>
                {(['timeline', 'list'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewLayout(mode)}
                    className={`px-3 py-1 rounded-full text-xs font-bold capitalize cursor-pointer transition ${
                      viewLayout === mode ? 'bg-[#212120] text-white' : 'text-[#4f4e48]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className={viewLayout === 'timeline' ? 'relative pl-6 space-y-3 border-l-2 border-[#212120]/15 ml-2' : 'space-y-3'}>
              {(dynamicsFilter === 'all' || dynamicsFilter === 'spec') &&
                (patient.specialtyRecords ?? []).map((rec) => (
                  <div key={rec.id} className="relative p-3.5 rounded-2xl bg-white border border-black/5 space-y-1">
                    {viewLayout === 'timeline' && (
                      <span
                        className="absolute -left-[31px] top-4 w-3.5 h-3.5 rounded-full border-2 border-white"
                        style={{ background: '#EAFA4F' }}
                      />
                    )}
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-extrabold text-[#92400e]">
                        {rec.department}{rec.toothFdi ? ` • #${rec.toothFdi}` : ''}
                      </span>
                      <span className="font-mono text-[#6B6A64]">{rec.date}</span>
                    </div>
                    <p className="text-sm font-bold text-[#212120]">{rec.summary}</p>
                  </div>
                ))}

              {(dynamicsFilter === 'all' || dynamicsFilter === 'tooth') &&
                allToothLogs.map((log) => (
                  <div key={log.id} className="relative">
                    {viewLayout === 'timeline' && (
                      <span className="absolute -left-[31px] top-4 w-3.5 h-3.5 rounded-full bg-[#212120] border-2 border-white" />
                    )}
                    <EditableToothLogCard patientId={patient.id} log={log} />
                  </div>
                ))}

              {(dynamicsFilter === 'all' || dynamicsFilter === 'soap') &&
                patient.soapNotes.map((s) => (
                  <div key={s.id} className="relative">
                    {viewLayout === 'timeline' && (
                      <span className="absolute -left-[31px] top-4 w-3.5 h-3.5 rounded-full bg-[#3B7A4A] border-2 border-white" />
                    )}
                    <EditableSoapNoteCard patientId={patient.id} note={s} />
                  </div>
                ))}

              {allToothLogs.length === 0 &&
                patient.soapNotes.length === 0 &&
                (patient.specialtyRecords ?? []).length === 0 && (
                  <p className="text-sm text-[#6B6A64] text-center py-8">
                    No clinical dynamics recorded yet. Open 3D Chart or OPD Fast Flow to log findings.
                  </p>
                )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: KURATO VISITS */}
      {tab === 'visits' && (
        <div className="rounded-3xl p-4 sm:p-5 space-y-4 os-page-enter" style={{ background: '#F1F0EC' }}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span
                className="px-2.5 py-0.5 rounded-full text-xs font-extrabold"
                style={{ background: '#EAFA4F', color: '#212120' }}
              >
                Next Visit
              </span>
              <h3 className="text-base font-extrabold text-[#212120]">
                Scheduled &amp; Past Visits ({patientAppointments.length})
              </h3>
            </div>
          </div>

          {patientAppointments[0] && (
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-2xl p-3 text-center" style={{ background: '#212120', color: '#ffffff' }}>
                <p className="text-xs opacity-70">Date</p>
                <p className="text-base font-extrabold font-mono mt-0.5">{patientAppointments[0].date}</p>
              </div>
              <div className="rounded-2xl p-3 text-center" style={{ background: '#212120', color: '#ffffff' }}>
                <p className="text-xs opacity-70">Time</p>
                <p className="text-base font-extrabold font-mono mt-0.5">{patientAppointments[0].time}</p>
              </div>
              <div className="rounded-2xl p-3 text-center" style={{ background: '#212120', color: '#ffffff' }}>
                <p className="text-xs opacity-70">Chair</p>
                <p className="text-sm font-extrabold mt-0.5 truncate">{patientAppointments[0].chair}</p>
              </div>
            </div>
          )}

          <div className="space-y-2">
            {patientAppointments.length === 0 ? (
              <p className="text-sm text-[#6B6A64] text-center py-6">No visits on file.</p>
            ) : (
              patientAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="p-3.5 rounded-2xl bg-white border border-black/5 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#212120]">{apt.procedure}</p>
                    <p className="text-xs text-[#6B6A64]">
                      {apt.date} · {apt.time} · {apt.officer} · {apt.chair}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#E6E5E0] text-[#212120] text-xs font-bold uppercase">
                    {apt.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: KURATO MEDICATIONS */}
      {tab === 'medications' && (
        <div className="rounded-3xl p-4 sm:p-5 os-page-enter" style={{ background: '#F1F0EC' }}>
          <MedicationsPanel patient={patient} />
        </div>
      )}

      {/* TAB 4: LABS & IMAGING */}
      {tab === 'labs' && (
        <div className="rounded-3xl p-4 sm:p-5 space-y-3 os-page-enter" style={{ background: '#F1F0EC' }}>
          <h3 className="text-base font-extrabold text-[#212120]">
            Complete Lab History &amp; Diagnostic Reports
          </h3>
          <PatientLabHistoryPanel patientId={patient.id} />
        </div>
      )}

      {/* TAB 5: BIO-DATA, READINESS & FULL PRINT/PDF */}
      {tab === 'biodata' && (
        <div className="rounded-3xl p-4 sm:p-5 space-y-4 os-page-enter" style={{ background: '#F1F0EC' }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-[#212120]">
                Bio-Data, Deployment Readiness &amp; Export
              </h3>
              <p className="text-xs text-[#6B6A64]">
                Edit demographics, update Class 1–4 readiness, or print full history by date/year range.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditForm({
                    name: patient.name,
                    rank: patient.rank,
                    cid: patient.cid,
                    serviceNo: patient.serviceNo,
                    phone: patient.phone,
                    unit: patient.unit,
                    age: String(patient.age),
                    bloodGroup: patient.bloodGroup,
                    allergiesText: patient.allergies.join(', '),
                  });
                  setEditOpen((v) => !v);
                }}
                className="px-3.5 py-2 rounded-full bg-white border border-black/10 text-xs font-bold text-[#212120] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                {editOpen ? 'Cancel Edit' : 'Edit Info / Phone'}
              </button>
              <button
                type="button"
                onClick={() => setPrintOpen(true)}
                className="px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{ background: '#212120', color: '#ffffff' }}
              >
                <FileText className="w-3.5 h-3.5" />
                Print Full Bio-Data / PDF
              </button>
              <a
                href={buildWhatsAppUrl(patient.phone, waMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-full bg-[#dcfce7] text-[#166534] text-xs font-bold inline-flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
            </div>
          </div>

          {editOpen && (
            <form onSubmit={handleSaveBio} className="p-4 rounded-2xl bg-white border border-black/10 space-y-2.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Full Name"
                  className="sm:col-span-2 px-3 py-2 rounded-xl bg-[#F1F0EC] border border-black/10"
                />
                <input
                  type="text"
                  value={editForm.rank}
                  onChange={(e) => setEditForm((f) => ({ ...f, rank: e.target.value }))}
                  placeholder="Rank"
                  className="px-3 py-2 rounded-xl bg-[#F1F0EC] border border-black/10"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={editForm.cid}
                  onChange={(e) => setEditForm((f) => ({ ...f, cid: e.target.value }))}
                  placeholder="CID"
                  className="px-3 py-2 rounded-xl bg-[#F1F0EC] border border-black/10 font-mono"
                />
                <input
                  type="text"
                  value={editForm.phone}
                  onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="Phone"
                  className="px-3 py-2 rounded-xl bg-[#F1F0EC] border border-black/10 font-mono"
                />
                <input
                  type="text"
                  value={editForm.unit}
                  onChange={(e) => setEditForm((f) => ({ ...f, unit: e.target.value }))}
                  placeholder="Unit"
                  className="px-3 py-2 rounded-xl bg-[#F1F0EC] border border-black/10"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="number"
                  value={editForm.age}
                  onChange={(e) => setEditForm((f) => ({ ...f, age: e.target.value }))}
                  placeholder="Age"
                  className="px-3 py-2 rounded-xl bg-[#F1F0EC] border border-black/10"
                />
                <input
                  type="text"
                  value={editForm.bloodGroup}
                  onChange={(e) => setEditForm((f) => ({ ...f, bloodGroup: e.target.value }))}
                  placeholder="Blood Group"
                  className="px-3 py-2 rounded-xl bg-[#F1F0EC] border border-black/10"
                />
                <input
                  type="text"
                  value={editForm.allergiesText}
                  onChange={(e) => setEditForm((f) => ({ ...f, allergiesText: e.target.value }))}
                  placeholder="Allergies (comma separated)"
                  className="px-3 py-2 rounded-xl bg-[#F1F0EC] border border-black/10"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#166534] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Save Bio-Data
              </button>
            </form>
          )}

          {/* Deployment Readiness 1-Tap Selector */}
          <div className="p-4 rounded-2xl bg-white border border-black/5 space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#6B6A64] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#3B7A4A]" />
              Deployment Dental Readiness
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['Class 1', 'Class 2', 'Class 3', 'Class 4'] as ReadinessClass[]).map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => updateReadinessClass(patient.id, cls)}
                  className={`py-2 rounded-xl text-sm font-bold border transition cursor-pointer ${
                    patient.readinessClass === cls
                      ? 'bg-[#212120] text-white border-transparent'
                      : 'bg-[#F1F0EC] text-[#212120] border-black/10 hover:bg-[#E6E5E0]'
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <PrintCenterSheet
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        patient={patient}
        initialDoc="report"
      />
    </div>
  );
};
