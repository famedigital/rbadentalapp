import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Mail,
  Pill,
  QrCode,
  Send,
  ShieldCheck,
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

export const PatientPortalView: React.FC = () => {
  const patients = useDentalStore((s) => s.patients);
  const appointments = useDentalStore((s) => s.appointments);
  const qrDoors = useDentalStore((s) => s.qrDoors);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const setActivePatient = useDentalStore((s) => s.setActivePatient);
  const checkInViaQr = useDentalStore((s) => s.checkInViaQr);
  const addAppointment = useDentalStore((s) => s.addAppointment);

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

  return (
    <div className="h-full overflow-y-auto px-4 lg:px-6 py-3.5 space-y-3.5 no-scrollbar">
      {/* Patient Portal Login / Identity Bar */}
      <div className="p-5 rounded-2xl border border-[var(--os-line)] bg-[var(--os-panel)] shadow-[var(--os-shadow)] space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--os-sage)]">
              My care · CID / phone
            </span>
            <h1 className="text-[26px] font-extrabold text-[var(--os-ink)] tracking-tight mt-1 leading-tight">
              Hello, {patient.name.split(' ')[0]}
            </h1>
            <p className="text-sm text-[var(--os-ink-soft)] mt-0.5">
              {patient.rank ? `${patient.rank} · ` : ''}
              CID {patient.cid} · {patient.phone}
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[var(--os-tile-2)] text-[var(--os-good)] border border-[var(--os-line)] text-[10px] font-bold flex items-center gap-1 shrink-0">
            <ShieldCheck className="w-3 h-3" />
            {patient.readinessClass}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            value={cidInput}
            onChange={(e) => setCidInput(e.target.value)}
            placeholder="Login with CID / Service No. / Phone..."
            className="px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)] placeholder:text-[var(--os-ink-soft)]"
          />
          <select
            value={patient.id}
            onChange={(e) => {
              setCidInput('');
              setActivePatient(e.target.value);
            }}
            className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                Switch Patient: {p.rank ? `${p.rank} ` : ''}
                {p.name} ({p.cid})
              </option>
            ))}
          </select>
        </div>
      </div>

      {toast && (
        <div className="px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs font-semibold text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          {toast}
        </div>
      )}

      {/* Door QR Check-In Card + WhatsApp Report */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl glass-card border-amber-500/30 space-y-2">
          <p className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
            <QrCode className="w-4 h-4" />
            At Hospital? Scan Door QR to Check-In
          </p>
          <p className="text-[11px] text-[var(--os-ink-soft)]">
            Select the door QR posted outside your room to notify the Doctor & Nurse immediately.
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
              Scan & Check-In
            </button>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl glass-card border-sky-500/30 flex flex-col justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-[var(--os-coral)] flex items-center gap-1.5">
              <Send className="w-4 h-4" />
              Free Email & Telegram Reports
            </p>
            <p className="text-[11px] text-[var(--os-ink-soft)] mt-0.5">
              Receive your dental report, medicines, and booking confirmation free via Email or Telegram.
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
                `RBA Dental Report — ${patient.name}`,
                waMessage
              )}
              className="py-2 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-[var(--os-ink)] font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <Mail className="w-3.5 h-3.5 text-amber-300" />
              Email
            </a>
          </div>
        </div>
      </div>

      {/* My Appointments + Self-Book */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl glass-card space-y-2">
          <p className="text-xs font-bold text-[var(--os-ink)]">
            My Scheduled Visits ({myAppointments.length})
          </p>
          {myAppointments.length === 0 ? (
            <p className="text-[11px] text-[var(--os-ink-soft)]">No upcoming visits scheduled.</p>
          ) : (
            myAppointments.map((apt) => (
              <div
                key={apt.id}
                className="p-2.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex items-center justify-between gap-2"
              >
                <div>
                  <p className="text-xs font-bold text-amber-300">
                    {apt.date} • {apt.time}
                  </p>
                  <p className="text-[11px] text-[var(--os-ink)]">{apt.procedure}</p>
                  <p className="text-[10px] text-[var(--os-ink-soft)]">{apt.officer.split(' (')[0]}</p>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-[var(--os-coral-soft)] text-[var(--os-coral)] border border-[var(--os-coral)]/30 text-[9px] font-bold uppercase">
                  {apt.status}
                </span>
              </div>
            ))
          )}
        </div>

        <form onSubmit={handleSelfBook} className="p-3.5 rounded-2xl glass-card space-y-2.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[var(--os-ink)] flex items-center gap-1.5">
              <CalendarPlus className="w-4 h-4 text-[var(--os-coral)]" />
              Request Appointment (Available Slots)
            </p>
            <span className="text-[9px] font-bold text-amber-300">Nurse/Doc Approval</span>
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

          {/* Available Time Slot Chips */}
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
                        ? 'gemini-btn border-transparent'
                        : 'bg-emerald-500/12 text-emerald-300 border-emerald-500/30 hover:border-emerald-400'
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
            className="w-full py-2 rounded-xl gemini-btn disabled:opacity-40 font-bold text-xs active:scale-95"
          >
            Request Slot ({bookTime}) — Await Nurse/Doc Approval
          </button>
        </form>
      </div>

      {/* My Medicines & Post-Op Dos and Don'ts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pb-3">
        <div className="p-3.5 rounded-2xl glass-card space-y-2">
          <p className="text-xs font-bold text-[var(--os-ink)] flex items-center gap-1.5">
            <Pill className="w-4 h-4 text-emerald-400" />
            My Prescribed Medicines ({patient.prescriptions.length})
          </p>
          {patient.prescriptions.length === 0 ? (
            <p className="text-[11px] text-[var(--os-ink-soft)]">No active prescriptions.</p>
          ) : (
            patient.prescriptions.map((rx) => (
              <div
                key={rx.id}
                className="p-2.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-0.5"
              >
                <div className="flex justify-between">
                  <span className="text-xs font-bold text-emerald-300">{rx.medication}</span>
                  <span className="text-[9px] font-bold text-[var(--os-ink-soft)]">
                    {rx.dispensed ? 'Dispensed' : 'Ready at Pharmacy'}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--os-ink-2)]">
                  {rx.dosage} • {rx.frequency} • {rx.duration}
                </p>
                <p className="text-[10px] text-[var(--os-ink-soft)]">{rx.instructions}</p>
              </div>
            ))
          )}
        </div>

        <div className="p-3.5 rounded-2xl glass-card space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold text-[var(--os-ink)] flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-[var(--os-coral)]" />
              Procedure Guide: Dos & Don'ts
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
            <p className="text-[10px] font-bold uppercase text-emerald-300">DOs:</p>
            {activeProtocol.dos.map((d) => (
              <p key={d} className="text-[var(--os-ink)]">
                ✓ {d}
              </p>
            ))}
            <p className="text-[10px] font-bold uppercase text-rose-300 pt-1">DON'Ts:</p>
            {activeProtocol.donts.map((d) => (
              <p key={d} className="text-[var(--os-ink-2)]">
                ✕ {d}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
