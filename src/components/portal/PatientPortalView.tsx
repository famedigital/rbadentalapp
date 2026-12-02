import React, { useMemo, useState } from 'react';
import {
  Activity,
  CalendarPlus,
  Check,
  CheckCircle2,
  ClipboardList,
  FlaskConical,
  HeartPulse,
  Mail,
  Moon,
  Pill,
  Plus,
  QrCode,
  Scale,
  Scan,
  Send,
  ShieldCheck,
  Stethoscope,
  Video,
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
  { label: 'Doctor Visit', icon: Stethoscope, tab: 'visits' as PortalTab, bg: 'bg-[#e6f3d6]', ink: 'text-[#1a251e]' },
  { label: 'Dental Care', icon: ShieldCheck, tab: 'visits' as PortalTab, bg: 'bg-[#f5e0d5]', ink: 'text-[#6e2a17]' },
  { label: 'Lab Test', icon: FlaskConical, tab: 'labs' as PortalTab, bg: 'bg-[#edf1f4]', ink: 'text-[#1e3a5f]' },
  { label: 'Imaging / X-Ray', icon: Scan, tab: 'labs' as PortalTab, bg: 'bg-[#f1e6cd]', ink: 'text-[#664400]' },
  { label: 'My Medicines', icon: Pill, tab: 'medicines' as PortalTab, bg: 'bg-[#dcfce7]', ink: 'text-[#166534]' },
  { label: 'Telehealth', icon: Video, tab: 'visits' as PortalTab, bg: 'bg-[#e0e7ff]', ink: 'text-[#3730a3]' },
];

export const PatientPortalView: React.FC = () => {
  const patients = useDentalStore((s) => s.patients);
  const appointments = useDentalStore((s) => s.appointments);
  const qrDoors = useDentalStore((s) => s.qrDoors);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const setActivePatient = useDentalStore((s) => s.setActivePatient);
  const checkInViaQr = useDentalStore((s) => s.checkInViaQr);
  const addAppointment = useDentalStore((s) => s.addAppointment);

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

  // Carevo Vitals & Adherence interactive state
  const [vitals, setVitals] = useState({
    heartRate: 72,
    bp: '118/76',
    sleepHours: 7.4,
    weightKg: 68.4,
  });
  const [logVitalOpen, setLogVitalOpen] = useState(false);
  const [takenDoseIds, setTakenDoseIds] = useState<Record<string, boolean>>({});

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
    <div className="h-full overflow-y-auto px-4 lg:px-6 py-3.5 space-y-3.5 no-scrollbar">
      {/* Carevo Forest-Green Greeting Hero */}
      <div
        className="p-5 rounded-3xl text-white shadow-[var(--os-shadow-lg)] space-y-3"
        style={{ background: '#2f3e34' }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#a4d66a]">
              Carevo + Curava Patient Portal · Whole-Body &amp; Dental
            </span>
            <h1 className="text-[26px] font-extrabold text-white tracking-tight mt-0.5 leading-tight">
              Hello, {patient.name.split(' ')[0]}!
            </h1>
            <p className="text-xs text-white/75 mt-0.5">
              {patient.rank ? `${patient.rank} · ` : ''}
              CID {patient.cid} · {patient.phone} · {patient.bloodGroup}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#a4d66a] text-[#1a251e] text-[10px] font-extrabold flex items-center gap-1 shrink-0">
            <ShieldCheck className="w-3.5 h-3.5" />
            {patient.readinessClass}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={cidInput}
            onChange={(e) => setCidInput(e.target.value)}
            placeholder="Login with CID / Service No. / Phone..."
            className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder:text-white/60 focus:outline-none focus:border-[#a4d66a]"
          />
          <select
            value={patient.id}
            onChange={(e) => {
              setCidInput('');
              setActivePatient(e.target.value);
            }}
            className="px-2.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white focus:outline-none focus:border-[#a4d66a]"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id} className="text-[#1b1a18] bg-white">
                Switch Patient: {p.rank ? `${p.rank} ` : ''}
                {p.name} ({p.cid})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Carevo Underline Sub-Navigation */}
      <div className="flex items-center gap-1.5 border-b border-[var(--os-line)] pb-1 overflow-x-auto no-scrollbar">
        {[
          { id: 'overview' as PortalTab, label: 'Overview & Vitals' },
          { id: 'visits' as PortalTab, label: `Visits & Doctors (${myAppointments.length})` },
          { id: 'medicines' as PortalTab, label: `My Medicines (${patient.prescriptions.length})` },
          { id: 'labs' as PortalTab, label: `Labs & Imaging (${patient.radiographs.length + 3})` },
        ].map((t) => {
          const active = portalTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setPortalTab(t.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#2f3e34] text-white shadow-sm'
                  : 'text-[var(--os-ink-soft)] hover:text-[var(--os-ink)] hover:bg-[var(--os-card-2)]'
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {toast && (
        <div className="px-3.5 py-2.5 rounded-2xl bg-[#dcfce7] border border-[#22c55e]/40 text-xs font-semibold text-[#166534] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" />
          {toast}
        </div>
      )}

      {/* TAB 1: OVERVIEW & VITALS (Carevo + Curava) */}
      {portalTab === 'overview' && (
        <div className="space-y-3.5 os-page-enter">
          {/* 4-Tile Pastel KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-2xl border border-[var(--os-line)] bg-[#e6f3d6]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#2f3e34]/70">Heart Rate</p>
              <p className="text-lg font-extrabold text-[#1a251e] mt-0.5 tabular-nums">{vitals.heartRate} bpm</p>
            </div>
            <div className="p-3 rounded-2xl border border-[var(--os-line)] bg-[#f5e0d5]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#6e2a17]/70">Blood Pressure</p>
              <p className="text-lg font-extrabold text-[#6e2a17] mt-0.5 tabular-nums">{vitals.bp} mmHg</p>
            </div>
            <div className="p-3 rounded-2xl border border-[var(--os-line)] bg-[#edf1f4]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1e3a5f]/70">Active Rx</p>
              <p className="text-lg font-extrabold text-[#1e3a5f] mt-0.5 tabular-nums">{patient.prescriptions.length} meds</p>
            </div>
            <div className="p-3 rounded-2xl border border-[var(--os-line)] bg-[#f1e6cd]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#664400]/70">Dental Findings</p>
              <p className="text-lg font-extrabold text-[#664400] mt-0.5 tabular-nums">{findingsCount} teeth</p>
            </div>
          </div>

          {/* Carevo Recent Readings + Log Vital */}
          <div className="p-4 rounded-2xl glass-card space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                  <HeartPulse className="w-4 h-4 text-[#d9532a]" />
                  Recent Health Readings
                </h2>
                <p className="text-[11px] text-[var(--os-ink-soft)]">
                  Whole-body vitals tracked alongside dental readiness
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLogVitalOpen((v) => !v)}
                className="px-3 py-1.5 rounded-full bg-[#2f3e34] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Log Reading
              </button>
            </div>

            {logVitalOpen && (
              <div className="p-3 rounded-2xl bg-[var(--os-card-2)] border border-[var(--os-line)] grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <label className="space-y-1">
                  <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Heart Rate (bpm)</span>
                  <input
                    type="number"
                    value={vitals.heartRate}
                    onChange={(e) => setVitals((v) => ({ ...v, heartRate: Number(e.target.value) || 72 }))}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Blood Pressure</span>
                  <input
                    type="text"
                    value={vitals.bp}
                    onChange={(e) => setVitals((v) => ({ ...v, bp: e.target.value }))}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Sleep (hrs)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={vitals.sleepHours}
                    onChange={(e) => setVitals((v) => ({ ...v, sleepHours: Number(e.target.value) || 7 }))}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Weight (kg)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={vitals.weightKg}
                    onChange={(e) => setVitals((v) => ({ ...v, weightKg: Number(e.target.value) || 68 }))}
                    className="w-full px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                  />
                </label>
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-2xl bg-[var(--os-card-2)] border border-[var(--os-line)] os-card-lift">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--os-ink-soft)]">
                  <span>Heart Rate</span>
                  <Activity className="w-3.5 h-3.5 text-[#2a7a46]" />
                </div>
                <p className="text-xl font-extrabold text-[var(--os-ink)] mt-1 tabular-nums">{vitals.heartRate} bpm</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#dcfce7] text-[#166534] text-[9px] font-bold">
                  Normal Resting
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--os-card-2)] border border-[var(--os-line)] os-card-lift">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--os-ink-soft)]">
                  <span>Blood Pressure</span>
                  <HeartPulse className="w-3.5 h-3.5 text-[#d9532a]" />
                </div>
                <p className="text-xl font-extrabold text-[var(--os-ink)] mt-1 tabular-nums">{vitals.bp}</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#dcfce7] text-[#166534] text-[9px] font-bold">
                  In Normal Band
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--os-card-2)] border border-[var(--os-line)] os-card-lift">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--os-ink-soft)]">
                  <span>Sleep</span>
                  <Moon className="w-3.5 h-3.5 text-[#3730a3]" />
                </div>
                <p className="text-xl font-extrabold text-[var(--os-ink)] mt-1 tabular-nums">{vitals.sleepHours} hrs</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#e0e7ff] text-[#3730a3] text-[9px] font-bold">
                  Restorative
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--os-card-2)] border border-[var(--os-line)] os-card-lift">
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--os-ink-soft)]">
                  <span>Weight Balance</span>
                  <Scale className="w-3.5 h-3.5 text-[#2f3e34]" />
                </div>
                <p className="text-xl font-extrabold text-[var(--os-ink)] mt-1 tabular-nums">{vitals.weightKg} kg</p>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#e6f3d6] text-[#1a251e] text-[9px] font-bold">
                  Healthy BMI
                </span>
              </div>
            </div>
          </div>

          {/* Curava Care Services Grid */}
          <div className="p-4 rounded-2xl glass-card space-y-2.5">
            <p className="text-xs font-extrabold text-[var(--os-ink)]">Care Services &amp; Quick Actions</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {CARE_SERVICES.map((svc) => {
                const Icon = svc.icon;
                return (
                  <button
                    key={svc.label}
                    type="button"
                    onClick={() => setPortalTab(svc.tab)}
                    className={`p-2.5 rounded-2xl ${svc.bg} ${svc.ink} flex flex-col items-center justify-center gap-1.5 text-center os-card-lift cursor-pointer`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] font-bold leading-tight">{svc.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Door QR Check-In Card + Free Reports */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl glass-card os-card-lift space-y-2">
              <p className="text-xs font-bold text-[#92400e] flex items-center gap-1.5">
                <QrCode className="w-4 h-4" />
                At Hospital? Scan Door QR to Check-In
              </p>
              <p className="text-[11px] text-[var(--os-ink-soft)]">
                Select the door QR posted outside your room to notify the Doctor &amp; Nurse immediately.
              </p>
              <div className="flex gap-2">
                <select
                  value={selectedDoorCode}
                  onChange={(e) => setSelectedDoorCode(e.target.value)}
                  className="flex-1 px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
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
                  className="px-3 py-2 rounded-xl gemini-gold-btn font-bold text-xs shrink-0 active:scale-95"
                >
                  Scan &amp; Check-In
                </button>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl glass-card os-card-lift flex flex-col justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[var(--os-coral)] flex items-center gap-1.5">
                  <Send className="w-4 h-4" />
                  Free Email &amp; Telegram Reports
                </p>
                <p className="text-[11px] text-[var(--os-ink-soft)] mt-0.5">
                  Receive your health summary, medicines, and booking confirmation free via Email or Telegram.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <a
                  href={buildTelegramUrl(patient.telegramHandle ?? '', waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2 rounded-xl gemini-btn font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  Telegram
                </a>
                <a
                  href={buildEmailUrl(
                    patient.email ?? '',
                    `RBA Health & Dental Report — ${patient.name}`,
                    waMessage
                  )}
                  className="py-2 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-[var(--os-ink)] font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
                >
                  <Mail className="w-3.5 h-3.5 text-[#92400e]" />
                  Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VISITS & DOCTORS (Carevo) */}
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
                    <p className="text-[10px] text-[var(--os-ink-soft)]">{apt.officer.split(' (')[0]} · {apt.chair}</p>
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
                      className={`px-2 py-1 rounded-lg text-[10px] font-mono font-bold border transition ${
                        isTaken
                          ? 'bg-rose-500/10 text-[var(--os-ink-soft)] border-white/5 line-through cursor-not-allowed'
                          : isSelected
                          ? 'bg-[#2f3e34] text-white border-transparent'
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
              className="w-full py-2 rounded-xl bg-[#2f3e34] text-white disabled:opacity-40 font-bold text-xs active:scale-95 cursor-pointer"
            >
              Request Slot ({bookTime}) — Await Nurse/Doc Approval
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: MY MEDICINES & CARE GUIDE (Kurato + Carevo) */}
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
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer ${
                        taken
                          ? 'bg-[#166534] text-white'
                          : 'bg-[var(--os-panel)] border border-[var(--os-line)] text-[var(--os-ink)]'
                      }`}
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
          </div>
        </div>
      )}

      {/* TAB 4: LABS & DIAGNOSTIC IMAGING (Radiva + Kurato) */}
      {portalTab === 'labs' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pb-3 os-page-enter">
          <div className="p-4 rounded-2xl glass-card space-y-2.5">
            <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
              <FlaskConical className="w-4 h-4 text-[#1e3a5f]" />
              Whole-Body Lab Results
            </p>
            <div className="space-y-2">
              {[
                { test: 'Full Blood Count (CBC)', ref: 'L-5512', result: 'Hb 14.2 g/dL · WBC 6.4', status: 'All normal', tone: 'bg-[#dcfce7] text-[#166534]' },
                { test: 'Fasting Blood Glucose', ref: 'L-5518', result: '5.3 mmol/L (95 mg/dL)', status: 'In range', tone: 'bg-[#dcfce7] text-[#166534]' },
                { test: 'Kidney & Electrolytes', ref: 'L-5519', result: 'eGFR >90 · Cr 0.9 mg/dL', status: 'Reviewed', tone: 'bg-[#e0f2fe] text-[#075985]' },
              ].map((lab) => (
                <div
                  key={lab.ref}
                  className="p-3 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-[var(--os-ink)]">{lab.test}</p>
                    <p className="text-[10px] text-[var(--os-ink-soft)]">
                      {lab.ref} · {lab.result}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${lab.tone}`}>
                    {lab.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl glass-card space-y-2.5">
            <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
              <Scan className="w-4 h-4 text-[#92400e]" />
              Radiology &amp; Oral Imaging (Radiva Plain-English Notes)
            </p>
            {patient.radiographs.length === 0 ? (
              <p className="text-[11px] text-[var(--os-ink-soft)]">No diagnostic imaging on file yet.</p>
            ) : (
              patient.radiographs.map((rad) => (
                <div
                  key={rad.id}
                  className="p-3 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[var(--os-ink)]">{rad.type}</span>
                    <span className="text-[10px] font-mono text-[var(--os-ink-soft)]">{rad.date}</span>
                  </div>
                  <p className="text-[11px] text-[var(--os-ink-2)]">{rad.findings}</p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
