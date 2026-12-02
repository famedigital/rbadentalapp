import React, { useMemo, useState } from 'react';
import {
  Activity,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  HeartPulse,
  Mail,
  Moon,
  Pill,
  Plus,
  Printer,
  QrCode,
  Scale,
  Scan,
  Send,
  ShieldCheck,
  Stethoscope,
  Video,
  CalendarPlus,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import {
  buildEmailUrl,
  buildTelegramUrl,
  CLINICAL_PROTOCOLS,
  formatPatientWhatsAppReport,
} from '../../data/clinicalProtocols';
import {
  getOffsetDateISO,
  RBA_CLINICAL_PROCEDURES,
  RBA_OFFICERS,
} from '../../data/seedData';
import { LabReportModal } from '../lab/LabReportModal';
import { PrintCenterSheet } from '../print/PrintCenterSheet';
import type { LabOrder } from '../../types/dental';

const PORTAL_SLOTS = [
  '08:30',
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '13:00',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
];

type PortalTab = 'overview' | 'visits' | 'medicines' | 'labs';

const CARE_SERVICES = [
  { label: 'Doctor', icon: Stethoscope, tab: 'visits' as PortalTab, bg: 'bg-[#e6f3d6]', ink: '#1a251e' },
  { label: 'Dental', icon: ShieldCheck, tab: 'visits' as PortalTab, bg: 'bg-[#f5e0d5]', ink: '#6e2a17' },
  { label: 'Lab Test', icon: FlaskConical, tab: 'labs' as PortalTab, bg: 'bg-[#edf1f4]', ink: '#1e3a5f' },
  { label: 'Imaging', icon: Scan, tab: 'labs' as PortalTab, bg: 'bg-[#f1e6cd]', ink: '#664400' },
  { label: 'Meds', icon: Pill, tab: 'medicines' as PortalTab, bg: 'bg-[#dcfce7]', ink: '#166534' },
  { label: 'Telehealth', icon: Video, tab: 'visits' as PortalTab, bg: 'bg-[#e0e7ff]', ink: '#3730a3' },
];

export const PatientPortalView: React.FC = () => {
  const patients = useDentalStore((s) => s.patients);
  const appointments = useDentalStore((s) => s.appointments);
  const qrDoors = useDentalStore((s) => s.qrDoors);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const setActivePatient = useDentalStore((s) => s.setActivePatient);
  const checkInViaQr = useDentalStore((s) => s.checkInViaQr);
  const addAppointment = useDentalStore((s) => s.addAppointment);
  const labOrders = useDentalStore((s) => s.labOrders);
  const submitPatientFollowUp = useDentalStore((s) => s.submitPatientFollowUp);

  const [portalTab, setPortalTab] = useState<PortalTab>('overview');
  const [cidInput, setCidInput] = useState('');
  const [selectedDoorCode, setSelectedDoorCode] = useState(qrDoors[0]?.code ?? '');
  const [bookDate, setBookDate] = useState(getOffsetDateISO(0));
  const [bookTime, setBookTime] = useState('10:30');
  const [bookProc, setBookProc] = useState(RBA_CLINICAL_PROCEDURES[6]);
  const [bookDoctor, setBookDoctor] = useState(RBA_OFFICERS[0]);
  const [patientEmail, setPatientEmail] = useState('');
  const [patientTelegram, setPatientTelegram] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [selectedProtocolIdx, setSelectedProtocolIdx] = useState(0);

  const [vitals, setVitals] = useState({
    heartRate: 72,
    bp: '118/76',
    sleepHours: 7.4,
    weightKg: 68.4,
  });
  const [logVitalOpen, setLogVitalOpen] = useState(false);
  const [takenDoseIds, setTakenDoseIds] = useState<Record<string, boolean>>({});
  const [fuFeeling, setFuFeeling] = useState<'Better' | 'Same' | 'Worse'>('Better');
  const [fuPain, setFuPain] = useState(2);
  const [fuNote, setFuNote] = useState('');
  const [reportOrder, setReportOrder] = useState<LabOrder | null>(null);
  const [printOpen, setPrintOpen] = useState(false);

  const patient = useMemo(() => {
    const q = cidInput.trim().toLowerCase();
    if (q) {
      const found = patients.find(
        (p) =>
          (p.cid ?? '').toLowerCase() === q ||
          p.serviceNo.toLowerCase() === q ||
          p.phone.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''))
      );
      if (found) return found;
    }
    return patients.find((p) => p.id === activePatientId) ?? patients[0];
  }, [patients, cidInput, activePatientId]);

  const myAppointments = appointments
    .filter((a) => a.patientId === patient.id && a.status !== 'cancelled')
    .sort((a, b) => a.date.localeCompare(b.date));

  const findingsCount = Object.values(patient.teeth).filter(
    (t) => t.status !== 'healthy'
  ).length;

  const waMessage = formatPatientWhatsAppReport({
    rank: patient.rank,
    name: patient.name,
    serviceNo: patient.serviceNo,
    readinessClass: patient.readinessClass,
    findingsCount,
    prescriptions: patient.prescriptions.map(
      (r) => `${r.medication} (${r.dosage}, ${r.frequency} x ${r.duration})`
    ),
    nextAppointment: myAppointments[0]
      ? `${myAppointments[0].date} at ${myAppointments[0].time}`
      : undefined,
  });

  const activeProtocol = CLINICAL_PROTOCOLS[selectedProtocolIdx] ?? CLINICAL_PROTOCOLS[0];

  const handleQrArrival = () => {
    const msg = checkInViaQr(patient.id, selectedDoorCode);
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const takenSlots = useMemo(() => {
    const docPrefix = bookDoctor.split(' (')[0];
    return new Set(
      appointments
        .filter(
          (a) =>
            a.date === bookDate &&
            a.status !== 'cancelled' &&
            a.officer.includes(docPrefix)
        )
        .map((a) => a.time)
    );
  }, [appointments, bookDate, bookDoctor]);

  const handleSelfBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (takenSlots.has(bookTime)) return;
    const contactNote = [
      patientEmail.trim() || patient.email ? `Email: ${patientEmail.trim() || patient.email}` : '',
      patientTelegram.trim() || patient.telegramHandle
        ? `TG: ${patientTelegram.trim() || patient.telegramHandle}`
        : '',
    ]
      .filter(Boolean)
      .join(' • ');

    addAppointment({
      patientId: patient.id,
      date: bookDate,
      time: bookTime,
      durationMin: 30,
      chair: 'Chair 1 (Main)',
      officer: bookDoctor,
      procedure: bookProc,
      priority: 'Routine',
      status: 'pending-approval',
      notes: `Self-booked via Portal (Awaiting Nurse/Doctor Approval)${contactNote ? ` • ${contactNote}` : ''}`,
    });
    setToast(
      `Booking request sent for ${bookDate} at ${bookTime}. Nurse/Doctor will confirm via Email & Telegram.`
    );
    setTimeout(() => setToast(null), 3500);
  };

  const takenCount = patient.prescriptions.filter((rx) => takenDoseIds[rx.id]).length;
  const adherencePct =
    patient.prescriptions.length > 0
      ? Math.round((takenCount / patient.prescriptions.length) * 100)
      : 100;

  return (
    <div className="h-full overflow-y-auto px-3.5 lg:px-5 py-2 space-y-2.5 no-scrollbar">
      {/* Pacely Warm-Paper Compact Patient Header */}
      <div className="px-4 py-2.5 rounded-2xl glass-card flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-lg font-extrabold tracking-tight text-[var(--os-ink)] leading-none">
              Hello, {patient.name.split(' ')[0]}
            </h1>
            <span className="px-2 py-0.5 rounded-full bg-[var(--os-tile-2)] text-[#1f4d3a] text-[10px] font-extrabold inline-flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              {patient.readinessClass}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[var(--os-tile-1)] text-[#6e2a17] text-[10px] font-bold">
              {findingsCount} findings
            </span>
          </div>
          <p className="text-[11px] text-[var(--os-ink-soft)] mt-0.5 truncate">
            {patient.rank ? `${patient.rank} · ` : ''}
            CID {patient.cid} · {patient.phone} · Blood {patient.bloodGroup}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          <input
            type="text"
            value={cidInput}
            onChange={(e) => setCidInput(e.target.value)}
            placeholder="CID / Service No. / Phone..."
            className="w-40 px-2.5 py-1.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-xs text-[var(--os-ink)] placeholder:text-[var(--os-ink-soft)] focus:outline-none"
          />
          <select
            value={patient.id}
            onChange={(e) => {
              setCidInput('');
              setActivePatient(e.target.value);
            }}
            className="max-w-[200px] px-2.5 py-1.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-xs font-semibold text-[var(--os-ink)] focus:outline-none"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.rank ? `${p.rank} ` : ''}
                {p.name} ({p.cid})
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setPrintOpen(true)}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--os-ink)] text-[var(--os-btn-ink)] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Bio-Data / PDF
          </button>
        </div>
      </div>

      {/* Sub-Navigation Pills */}
      <div className="flex items-center justify-between gap-2 border-b border-[var(--os-line)] pb-1.5 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'overview' as PortalTab, label: 'At a Glance' },
            { id: 'visits' as PortalTab, label: `Visits & Doctors (${myAppointments.length})` },
            { id: 'medicines' as PortalTab, label: `Medicines (${patient.prescriptions.length})` },
            { id: 'labs' as PortalTab, label: `Labs & Imaging (${labOrders.filter((o) => o.patientId === patient.id).length})` },
          ].map((t) => {
            const active = portalTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setPortalTab(t.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--os-ink)] text-[var(--os-btn-ink)] shadow-sm'
                    : 'text-[var(--os-ink-soft)] hover:text-[var(--os-ink)] hover:bg-[var(--os-card-2)]'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
        {portalTab === 'overview' && (
          <button
            type="button"
            onClick={() => setLogVitalOpen((v) => !v)}
            className="px-2.5 py-1 rounded-full bg-[var(--os-coral)] text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <Plus className="w-3 h-3" />
            Log Vitals
          </button>
        )}
      </div>

      {toast && (
        <div className="px-3 py-2 rounded-xl bg-[#dcfce7] border border-[#22c55e]/40 text-xs font-semibold text-[#166534] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" />
          {toast}
        </div>
      )}

      {/* TAB 1: AT A GLANCE (Zero redundant KPIs, fits cleanly without scrolling) */}
      {portalTab === 'overview' && (
        <div className="space-y-2.5 os-page-enter">
          {logVitalOpen && (
            <div className="p-2.5 rounded-2xl bg-[var(--os-panel)] border border-[var(--os-line)] grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <label className="space-y-0.5">
                <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Heart Rate (bpm)</span>
                <input
                  type="number"
                  value={vitals.heartRate}
                  onChange={(e) => setVitals((v) => ({ ...v, heartRate: Number(e.target.value) || 72 }))}
                  className="w-full px-2 py-1 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Blood Pressure</span>
                <input
                  type="text"
                  value={vitals.bp}
                  onChange={(e) => setVitals((v) => ({ ...v, bp: e.target.value }))}
                  className="w-full px-2 py-1 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Sleep (hrs)</span>
                <input
                  type="number"
                  step="0.1"
                  value={vitals.sleepHours}
                  onChange={(e) => setVitals((v) => ({ ...v, sleepHours: Number(e.target.value) || 7 }))}
                  className="w-full px-2 py-1 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
                />
              </label>
              <label className="space-y-0.5">
                <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Weight (kg)</span>
                <input
                  type="number"
                  step="0.1"
                  value={vitals.weightKg}
                  onChange={(e) => setVitals((v) => ({ ...v, weightKg: Number(e.target.value) || 68 }))}
                  className="w-full px-2 py-1 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
                />
              </label>
            </div>
          )}

          {/* Compact 4-Tile Vitals Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <div className="p-2.5 rounded-2xl bg-[#e6f3d6] border border-[var(--os-line)] flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#2f3e34]/75">Heart Rate</p>
                <p className="text-base font-extrabold text-[#1a251e] tabular-nums">{vitals.heartRate} bpm</p>
              </div>
              <Activity className="w-4 h-4 text-[#166534] shrink-0" />
            </div>
            <div className="p-2.5 rounded-2xl bg-[#f5e0d5] border border-[var(--os-line)] flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#6e2a17]/75">Blood Pressure</p>
                <p className="text-base font-extrabold text-[#6e2a17] tabular-nums">{vitals.bp}</p>
              </div>
              <HeartPulse className="w-4 h-4 text-[#d9532a] shrink-0" />
            </div>
            <div className="p-2.5 rounded-2xl bg-[#edf1f4] border border-[var(--os-line)] flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#1e3a5f]/75">Sleep</p>
                <p className="text-base font-extrabold text-[#1e3a5f] tabular-nums">{vitals.sleepHours} hrs</p>
              </div>
              <Moon className="w-4 h-4 text-[#3730a3] shrink-0" />
            </div>
            <div className="p-2.5 rounded-2xl bg-[#f1e6cd] border border-[var(--os-line)] flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#664400]/75">Weight</p>
                <p className="text-base font-extrabold text-[#664400] tabular-nums">{vitals.weightKg} kg</p>
              </div>
              <Scale className="w-4 h-4 text-[#664400] shrink-0" />
            </div>
          </div>

          {/* 3-Column At-a-Glance Bento Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
            {/* Col 1: Next Visit & Door QR Check-In */}
            <div className="lg:col-span-4 p-3 rounded-2xl glass-card space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                  <CalendarDays className="w-3.5 h-3.5 text-[#2f3e34]" />
                  Next Visit &amp; Check-In
                </p>
                <button
                  type="button"
                  onClick={() => setPortalTab('visits')}
                  className="text-[10px] font-bold text-[#2f3e34] underline cursor-pointer"
                >
                  Book
                </button>
              </div>

              {myAppointments[0] ? (
                <div className="p-2.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#92400e]">
                      {myAppointments[0].date} · {myAppointments[0].time}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-full bg-[var(--os-coral-soft)] text-[var(--os-coral)] text-[9px] font-bold uppercase">
                      {myAppointments[0].status}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-[var(--os-ink)] truncate">
                    {myAppointments[0].procedure}
                  </p>
                  <p className="text-[10px] text-[var(--os-ink-soft)] truncate">
                    {myAppointments[0].officer.split(' (')[0]} · {myAppointments[0].chair}
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-[var(--os-ink-soft)]">No upcoming visits booked.</p>
              )}

              <div className="pt-1 border-t border-[var(--os-line)] space-y-1.5">
                <p className="text-[10px] font-bold text-[#92400e] flex items-center gap-1">
                  <QrCode className="w-3.5 h-3.5" />
                  Door QR Check-In
                </p>
                <div className="flex gap-1.5">
                  <select
                    value={selectedDoorCode}
                    onChange={(e) => setSelectedDoorCode(e.target.value)}
                    className="flex-1 min-w-0 px-2 py-1.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-[11px] text-[var(--os-ink)]"
                  >
                    {qrDoors.map((d) => (
                      <option key={d.id} value={d.code}>
                        {d.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleQrArrival}
                    className="px-2.5 py-1.5 rounded-xl gemini-gold-btn font-bold text-[11px] shrink-0 cursor-pointer"
                  >
                    Check-In
                  </button>
                </div>
              </div>
            </div>

            {/* Col 2: Today's Medicines Checklist */}
            <div className="lg:col-span-4 p-3 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-[#166534]" />
                  Today&apos;s Meds ({takenCount}/{patient.prescriptions.length})
                </p>
                <button
                  type="button"
                  onClick={() => setPortalTab('medicines')}
                  className="text-[10px] font-bold text-[#166534] underline cursor-pointer"
                >
                  All ({patient.prescriptions.length})
                </button>
              </div>
              <div className="h-1.5 rounded-full bg-[var(--os-card-2)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#2f3e34] transition-all duration-300"
                  style={{ width: `${adherencePct}%` }}
                />
              </div>
              <div className="space-y-1.5">
                {patient.prescriptions.length === 0 ? (
                  <p className="text-[11px] text-[var(--os-ink-soft)]">No active prescriptions.</p>
                ) : (
                  patient.prescriptions.slice(0, 3).map((rx) => {
                    const taken = Boolean(takenDoseIds[rx.id]);
                    return (
                      <div
                        key={rx.id}
                        className="p-2 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[11px] font-bold text-[#166534] truncate">{rx.medication}</p>
                          <p className="text-[10px] text-[var(--os-ink-soft)] truncate">
                            {rx.dosage} · {rx.frequency}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setTakenDoseIds((prev) => ({ ...prev, [rx.id]: !prev[rx.id] }))
                          }
                          style={
                            taken
                              ? { background: '#166534', color: '#ffffff' }
                              : { background: '#ffffff', color: '#1b1a18' }
                          }
                          className="px-2 py-1 rounded-full border border-[var(--os-line)] text-[10px] font-bold shrink-0 cursor-pointer"
                        >
                          {taken ? '✓ Taken' : 'Take'}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Col 3: Care Services + Free Reports */}
            <div className="lg:col-span-4 p-3 rounded-2xl glass-card space-y-2.5">
              <p className="text-xs font-extrabold text-[var(--os-ink)]">
                Care Services &amp; Reports
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {CARE_SERVICES.map((svc) => {
                  const Icon = svc.icon;
                  return (
                    <button
                      key={svc.label}
                      type="button"
                      onClick={() => setPortalTab(svc.tab)}
                      style={{ color: svc.ink }}
                      className={`p-2 rounded-xl ${svc.bg} flex flex-col items-center justify-center gap-1 text-center os-card-lift cursor-pointer`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold leading-tight">{svc.label}</span>
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-[var(--os-line)]">
                <a
                  href={buildTelegramUrl(patient.telegramHandle ?? '', waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 rounded-xl gemini-btn font-bold text-[11px] flex items-center justify-center gap-1"
                >
                  <Send className="w-3 h-3" />
                  Telegram
                </a>
                <a
                  href={buildEmailUrl(
                    patient.email ?? '',
                    `RBA Health & Dental Report — ${patient.name}`,
                    waMessage
                  )}
                  className="py-1.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-[var(--os-ink)] font-bold text-[11px] flex items-center justify-center gap-1"
                >
                  <Mail className="w-3 h-3 text-[#92400e]" />
                  Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VISITS & DOCTORS */}
      {portalTab === 'visits' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 os-page-enter">
          <div className="p-4 rounded-2xl glass-card space-y-2.5">
            <p className="text-xs font-extrabold text-[var(--os-ink)]">
              My Scheduled Visits ({myAppointments.length})
            </p>
            {myAppointments.length === 0 ? (
              <p className="text-[11px] text-[var(--os-ink-soft)]">No upcoming visits scheduled.</p>
            ) : (
              myAppointments.map((apt) => (
                <div
                  key={apt.id}
                  className="p-3 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-[#92400e]">
                      {apt.date} • {apt.time}
                    </p>
                    <p className="text-[11px] font-semibold text-[var(--os-ink)]">{apt.procedure}</p>
                    <p className="text-[10px] text-[var(--os-ink-soft)]">
                      {apt.officer.split(' (')[0]} · {apt.chair}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[var(--os-coral-soft)] text-[var(--os-coral)] border border-[var(--os-coral)]/30 text-[9px] font-bold uppercase">
                    {apt.status}
                  </span>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSelfBook} className="p-4 rounded-2xl glass-card space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                <CalendarPlus className="w-4 h-4 text-[var(--os-coral)]" />
                Book Doctor / Dental Visit
              </p>
              <span className="text-[9px] font-bold text-[#92400e]">Nurse/Doc Approval</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={bookDate}
                onChange={(e) => setBookDate(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
              />
              <select
                value={bookDoctor}
                onChange={(e) => setBookDoctor(e.target.value)}
                className="px-2 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
              >
                {RBA_OFFICERS.map((doc) => (
                  <option key={doc} value={doc}>
                    {doc.split(' (')[0]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="text-[10px] font-semibold text-[var(--os-ink-soft)] block mb-1">
                Available Slots for {bookDoctor.split(' (')[0]} ({bookDate}):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PORTAL_SLOTS.map((slot) => {
                  const isTaken = takenSlots.has(slot);
                  const isSelected = bookTime === slot && !isTaken;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={isTaken}
                      onClick={() => setBookTime(slot)}
                      style={isSelected ? { background: '#2f3e34', color: '#ffffff' } : undefined}
                      className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold border transition ${
                        isTaken
                          ? 'bg-rose-500/10 text-[var(--os-ink-soft)] border-white/5 line-through cursor-not-allowed'
                          : isSelected
                          ? 'border-transparent'
                          : 'bg-[#dcfce7] text-[#166534] border-[#22c55e]/35 hover:border-[#16a34a]'
                      }`}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <select
              value={bookProc}
              onChange={(e) => setBookProc(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
            >
              {RBA_CLINICAL_PROCEDURES.map((pr) => (
                <option key={pr} value={pr}>
                  {pr}
                </option>
              ))}
            </select>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="email"
                value={patientEmail}
                onChange={(e) => setPatientEmail(e.target.value)}
                placeholder={patient.email || 'Email for confirmation'}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
              />
              <input
                type="text"
                value={patientTelegram}
                onChange={(e) => setPatientTelegram(e.target.value)}
                placeholder={patient.telegramHandle || 'Telegram @username'}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
              />
            </div>

            <button
              type="submit"
              disabled={takenSlots.has(bookTime)}
              style={{ background: '#2f3e34', color: '#ffffff' }}
              className="w-full py-2 rounded-xl disabled:opacity-40 font-bold text-xs active:scale-95 cursor-pointer"
            >
              Request Slot ({bookTime}) — Await Nurse/Doc Approval
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: MY MEDICINES & CARE GUIDE */}
      {portalTab === 'medicines' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pb-3 os-page-enter">
          <div className="p-4 rounded-2xl glass-card space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                <Pill className="w-4 h-4 text-[#166534]" />
                Today&apos;s Medicines ({takenCount}/{patient.prescriptions.length} taken)
              </p>
              <span className="px-2 py-0.5 rounded-full bg-[#e6f3d6] text-[#1a251e] text-[10px] font-extrabold tabular-nums">
                {adherencePct}% today
              </span>
            </div>

            <div className="h-2 rounded-full bg-[var(--os-card-2)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#2f3e34] transition-all duration-300"
                style={{ width: `${adherencePct}%` }}
              />
            </div>

            {patient.prescriptions.length === 0 ? (
              <p className="text-[11px] text-[var(--os-ink-soft)]">No active prescriptions.</p>
            ) : (
              patient.prescriptions.map((rx) => {
                const taken = Boolean(takenDoseIds[rx.id]);
                return (
                  <div
                    key={rx.id}
                    className={`p-3 rounded-xl border flex items-start justify-between gap-2 transition ${
                      taken
                        ? 'bg-[#dcfce7]/60 border-[#22c55e]/35'
                        : 'bg-[var(--os-card-2)] border-[var(--os-line)]'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-[#166534]">{rx.medication}</span>
                      <p className="text-[11px] text-[var(--os-ink-2)]">
                        {rx.dosage} • {rx.frequency} • {rx.duration}
                      </p>
                      <p className="text-[10px] text-[var(--os-ink-soft)]">{rx.instructions}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setTakenDoseIds((prev) => ({ ...prev, [rx.id]: !prev[rx.id] }))
                      }
                      style={
                        taken
                          ? { background: '#166534', color: '#ffffff' }
                          : { background: '#ffffff', color: '#1b1a18' }
                      }
                      className="px-2.5 py-1 rounded-full border border-[var(--os-line)] text-[10px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      {taken ? 'Taken' : 'Mark Taken'}
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className="p-4 rounded-2xl glass-card space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-[var(--os-coral)]" />
                Procedure Guide: Dos &amp; Don&apos;ts
              </p>
              <select
                value={selectedProtocolIdx}
                onChange={(e) => setSelectedProtocolIdx(Number(e.target.value))}
                className="px-2 py-1 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] text-[10px] text-[var(--os-coral)]"
              >
                {CLINICAL_PROTOCOLS.map((p, i) => (
                  <option key={p.procedure} value={i}>
                    {p.procedure}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5 text-[11px]">
              <p className="text-[10px] font-bold uppercase text-[#166534]">DOs:</p>
              {activeProtocol.dos.map((d) => (
                <p key={d} className="text-[var(--os-ink)]">
                  ✓ {d}
                </p>
              ))}
              <p className="text-[10px] font-bold uppercase text-[#991b1b] pt-1">DON&apos;Ts:</p>
              {activeProtocol.donts.map((d) => (
                <p key={d} className="text-[var(--os-ink-2)]">
                  ✕ {d}
                </p>
              ))}
            </div>

            {/* Post-Med Async Recovery Check-In (Eliminates unnecessary follow-up door queue) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!fuNote.trim()) return;
                submitPatientFollowUp({
                  patientId: patient.id,
                  painScore: fuPain,
                  feeling: fuFeeling,
                  note: fuNote.trim(),
                });
                setFuNote('');
                setToast('Recovery update sent directly to your Doctor — no need to wait in queue unless called.');
                setTimeout(() => setToast(null), 3200);
              }}
              className="pt-3 mt-2 border-t border-[var(--os-line)] space-y-2"
            >
              <p className="text-xs font-extrabold text-[var(--os-ink)]">
                Post-Med Recovery Update (Send to Doctor Remotely)
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <select
                  value={fuFeeling}
                  onChange={(e) => setFuFeeling(e.target.value as 'Better' | 'Same' | 'Worse')}
                  className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                >
                  <option value="Better">Feeling Better</option>
                  <option value="Same">About the Same</option>
                  <option value="Worse">Feeling Worse</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={fuPain}
                  onChange={(e) => setFuPain(Number(e.target.value))}
                  placeholder="Pain 0-10"
                  className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                />
              </div>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  required
                  value={fuNote}
                  onChange={(e) => setFuNote(e.target.value)}
                  placeholder="How do you feel after taking your medicines?"
                  className="flex-1 px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs"
                />
                <button
                  type="submit"
                  style={{ background: '#2f3e34', color: '#ffffff' }}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer shrink-0"
                >
                  Send Update
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: LABS & DIAGNOSTIC IMAGING */}
      {portalTab === 'labs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pb-3 os-page-enter">
          <div className="p-4 rounded-2xl glass-card space-y-2.5">
            <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-[#1e3a5f]" />
              Live Digital Lab Reports (Doctor-Verified)
            </p>
            <div className="space-y-2">
              {labOrders.filter((o) => o.patientId === patient.id).length === 0 ? (
                <p className="text-[11px] text-[var(--os-ink-soft)]">No lab orders on file.</p>
              ) : (
                labOrders
                  .filter((o) => o.patientId === patient.id)
                  .map((ord) => (
                    <div
                      key={ord.id}
                      className="p-3 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[var(--os-ink)]">
                          {ord.sampleId} · {ord.tests.join(', ')}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            ord.status === 'doctor-verified'
                              ? 'bg-[#dcfce7] text-[#166534]'
                              : 'bg-[#fef3c7] text-[#92400e]'
                          }`}
                        >
                          {ord.status.replace('-', ' ')}
                        </span>
                      </div>
                      {ord.readings.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {ord.readings.map((r) => (
                            <span
                              key={r.parameter}
                              className="px-1.5 py-0.5 rounded bg-white border border-[var(--os-line)] text-[10px]"
                            >
                              {r.parameter}: <strong>{r.value}</strong> {r.unit} ({r.flag})
                            </span>
                          ))}
                        </div>
                      )}
                      {ord.doctorNotes && (
                        <p className="text-[10px] text-[#166534] font-semibold">
                          Doctor Note: {ord.doctorNotes}
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => setReportOrder(ord)}
                        className="mt-1 px-2.5 py-1 rounded-lg bg-[#1e3a5f] text-white text-[10px] font-bold cursor-pointer"
                      >
                        View / Print / Save PDF
                      </button>
                    </div>
                  ))
              )}
            </div>
          </div>

          <div className="p-4 rounded-2xl glass-card space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                <Scan className="w-4 h-4 text-[#92400e]" />
                Radiology &amp; Oral Imaging (Radiva Plain-English Notes)
              </p>
              <span className="px-2 py-0.5 rounded-full bg-[#e6f3d6] text-[#1a251e] text-[10px] font-extrabold">
                Scan Score 91/100
              </span>
            </div>
            {patient.radiographs.length === 0 ? (
              <p className="text-[11px] text-[var(--os-ink-soft)]">No diagnostic imaging on file yet.</p>
            ) : (
              patient.radiographs.map((rad) => (
                <div
                  key={rad.id}
                  className="p-3 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--os-ink)]">{rad.type}</span>
                    <span className="text-[10px] font-mono text-[var(--os-ink-soft)]">{rad.date}</span>
                  </div>
                  <p className="text-[11px] text-[var(--os-ink-2)]">{rad.findings}</p>
                  <p className="text-[10px] text-[#166534] bg-[#dcfce7]/60 rounded-lg px-2 py-1">
                    <strong>Plain-English Note:</strong> No acute fracture or hidden abscess seen; routine follow-up advised.
                  </p>
                </div>
              ))
            )}
          </div>

          {/* Carevo Health Profile: Conditions, Allergies, Vaccines & Emergency */}
          <div className="lg:col-span-2 p-4 rounded-2xl glass-card space-y-2.5">
            <p className="text-xs font-extrabold text-[var(--os-ink)]">
              Whole-Body Health Profile (Carevo Records)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-1">
                <p className="text-[10px] font-bold uppercase text-[var(--os-ink-soft)]">Conditions</p>
                {patient.systemicConditions.length === 0 ? (
                  <p className="text-[11px] text-[#166534] font-semibold">No chronic conditions</p>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {patient.systemicConditions.map((c) => (
                      <span key={c} className="px-2 py-0.5 rounded-full bg-[#fef3c7] text-[#92400e] text-[10px] font-bold">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="p-3 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-1">
                <p className="text-[10px] font-bold uppercase text-[var(--os-ink-soft)]">Allergies</p>
                {patient.allergies.length === 0 ? (
                  <p className="text-[11px] text-[#166534] font-semibold">No known allergies</p>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {patient.allergies.map((a) => (
                      <span key={a} className="px-2 py-0.5 rounded-full bg-[#fee2e2] text-[#991b1b] text-[10px] font-bold">
                        {a} — Alert
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="p-3 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-1">
                <p className="text-[10px] font-bold uppercase text-[var(--os-ink-soft)]">Vaccines &amp; Identity</p>
                <p className="text-[11px] text-[var(--os-ink)] font-semibold">
                  Blood {patient.bloodGroup} · Tetanus &amp; Flu Up to Date
                </p>
                <p className="text-[10px] text-[var(--os-ink-soft)]">
                  Unit: {patient.unit} · {patient.phone}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <LabReportModal order={reportOrder} onClose={() => setReportOrder(null)} />
      <PrintCenterSheet
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        patient={patient}
        initialDoc="report"
      />
    </div>
  );
};
