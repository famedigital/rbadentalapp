import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Box,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Mail,
  MessageCircle,
  PhoneCall,
  Plus,
  QrCode,
  Send,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import {
  getOffsetDateISO,
  RBA_CLINICAL_PROCEDURES,
  RBA_NURSES,
  RBA_OFFICERS,
} from '../../data/seedData';
import { buildEmailUrl, buildTelegramUrl, buildWhatsAppUrl } from '../../data/clinicalProtocols';
import type { AppointmentPriority, AppointmentStatus } from '../../types/dental';
import { BottomSheet } from '../layout/BottomSheet';

const CHAIRS: Array<'Chair 1 (Main)' | 'Chair 2 (Surgery)' | 'Chair 3 (Triage)'> = [
  'Chair 1 (Main)',
  'Chair 2 (Surgery)',
  'Chair 3 (Triage)',
];

const HOURS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
];

const STATUS_STYLE: Record<
  AppointmentStatus,
  { label: string; card: string; badge: string; next?: AppointmentStatus; nextLabel?: string }
> = {
  'pending-approval': {
    label: 'Pending Approval',
    card: 'bg-[#fef7e6] border-[#d97706]/40 border-dashed hover:border-[#d97706]',
    badge: 'bg-[#fef3c7] text-[#92400e] border-[#f59e0b]/40',
    next: 'scheduled',
    nextLabel: 'Approve & Confirm',
  },
  scheduled: {
    label: 'Scheduled',
    card: 'bg-[#eef2ff] border-[#6366f1]/30 hover:border-[#4f46e5]/60',
    badge: 'bg-[#e0e7ff] text-[#3730a3] border-[#6366f1]/30',
    next: 'checked-in',
    nextLabel: 'Check In',
  },
  'checked-in': {
    label: 'Checked In',
    card: 'bg-[#ecfeff] border-[#0284c7]/35 hover:border-[#0284c7]/70',
    badge: 'bg-[var(--os-coral-soft)] text-[var(--os-coral)] border-[var(--os-coral)]/30',
    next: 'in-chair',
    nextLabel: 'Seat in Chair',
  },
  'in-chair': {
    label: 'In Chair',
    card: 'bg-[#fff7ed] border-[#ea580c]/40 hover:border-[#ea580c]/70',
    badge: 'bg-[#ffedd5] text-[#9a3412] border-[#f97316]/40',
    next: 'completed',
    nextLabel: 'Complete',
  },
  completed: {
    label: 'Done',
    card: 'bg-[#ecfdf5] border-[#10b981]/30 opacity-85',
    badge: 'bg-[#dcfce7] text-[#166534] border-[#22c55e]/35',
  },
  cancelled: {
    label: 'Cancelled',
    card: 'bg-[#fef2f2] border-[#ef4444]/25 opacity-65',
    badge: 'bg-[#fee2e2] text-[#991b1b] border-[#ef4444]/30',
  },
};

export const ScheduleView: React.FC = () => {
  const appointments = useDentalStore((s) => s.appointments);
  const patients = useDentalStore((s) => s.patients);
  const selectedDate = useDentalStore((s) => s.selectedDate);
  const setSelectedDate = useDentalStore((s) => s.setSelectedDate);
  const updateAppointmentStatus = useDentalStore((s) => s.updateAppointmentStatus);
  const updateAppointment = useDentalStore((s) => s.updateAppointment);
  const deleteAppointment = useDentalStore((s) => s.deleteAppointment);
  const addAppointment = useDentalStore((s) => s.addAppointment);
  const logNurseCall = useDentalStore((s) => s.logNurseCall);
  const openPatientIn3D = useDentalStore((s) => s.openPatientIn3D);

  const [viewSpan, setViewSpan] = useState<'day' | 'week' | 'month'>('day');
  const [chairFilter, setChairFilter] = useState<string>('ALL');
  const [staffFilter, setStaffFilter] = useState<string>('ALL');
  const [bookOpen, setBookOpen] = useState(false);
  const [activeAptId, setActiveAptId] = useState<string | null>(null);
  const [editAptOpen, setEditAptOpen] = useState(false);
  const [editAptForm, setEditAptForm] = useState({
    patientId: '',
    date: '',
    time: '09:00',
    chair: 'Chair 1 (Main)' as 'Chair 1 (Main)' | 'Chair 2 (Surgery)' | 'Chair 3 (Triage)',
    officer: RBA_OFFICERS[0],
    procedure: RBA_CLINICAL_PROCEDURES[0],
  });

  // New Booking Form State
  const [patientId, setPatientId] = useState(patients[0]?.id ?? '');
  const [time, setTime] = useState('15:00');
  const [durationMin, setDurationMin] = useState(45);
  const [chair, setChair] = useState<'Chair 1 (Main)' | 'Chair 2 (Surgery)' | 'Chair 3 (Triage)'>(
    'Chair 1 (Main)'
  );
  const [officer, setOfficer] = useState(RBA_OFFICERS[0]);
  const [procedure, setProcedure] = useState(RBA_CLINICAL_PROCEDURES[1]);
  const [toothFdi, setToothFdi] = useState<string>('');
  const [priority, setPriority] = useState<AppointmentPriority>('Routine');
  const [notes, setNotes] = useState('');

  const weekDays = useMemo(() => {
    const base = new Date(selectedDate + 'T00:00:00');
    const dayOfWeek = (base.getDay() + 6) % 7; // Mon=0..Sun=6
    const monday = new Date(base);
    monday.setDate(base.getDate() - dayOfWeek);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const iso = `${y}-${m}-${day}`;
      return {
        iso,
        dayName: d.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNum: d.getDate(),
        count: appointments.filter((a) => a.date === iso && a.status !== 'cancelled').length,
      };
    });
  }, [appointments, selectedDate]);

  const monthCells = useMemo(() => {
    const base = new Date(selectedDate + 'T00:00:00');
    const year = base.getFullYear();
    const month = base.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // Mon=0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ iso: string | null; dayNum?: number }> = [];
    for (let i = 0; i < startOffset; i++) cells.push({ iso: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ iso, dayNum: d });
    }
    return cells;
  }, [selectedDate]);

  const filteredAppointments = useMemo(() => {
    return appointments
      .filter((a) => a.status !== 'cancelled')
      .filter((a) => (chairFilter === 'ALL' ? true : a.chair.startsWith(chairFilter)))
      .filter((a) =>
        staffFilter === 'ALL'
          ? true
          : a.officer.includes(staffFilter) || (a.nurse ?? '').includes(staffFilter)
      );
  }, [appointments, chairFilter, staffFilter]);

  const dayAppointments = useMemo(() => {
    return filteredAppointments
      .filter((a) => a.date === selectedDate)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [filteredAppointments, selectedDate]);

  const hasConflict = useMemo(() => {
    return appointments.some(
      (a) =>
        a.date === selectedDate &&
        a.chair === chair &&
        a.time === time &&
        a.status !== 'cancelled'
    );
  }, [appointments, selectedDate, chair, time]);

  const activeApt = appointments.find((a) => a.id === activeAptId) ?? null;
  const activeAptPatient = activeApt
    ? patients.find((p) => p.id === activeApt.patientId) ?? null
    : null;

  const shiftDate = (days: number) => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + days);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate()
    ).padStart(2, '0')}`;
    setSelectedDate(iso);
  };

  const openQuickBookAt = (slotTime: string, slotChair?: typeof chair) => {
    setTime(slotTime);
    if (slotChair) setChair(slotChair);
    setBookOpen(true);
  };

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId) return;
    addAppointment({
      patientId,
      date: selectedDate,
      time,
      durationMin,
      chair,
      officer,
      procedure,
      toothFdi: toothFdi ? Number(toothFdi) : undefined,
      priority,
      status: 'scheduled',
      notes: notes.trim() || undefined,
    });
    setBookOpen(false);
    setToothFdi('');
    setNotes('');
  };

  const pendingRequests = useMemo(
    () =>
      appointments
        .filter((a) => a.status === 'pending-approval')
        .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)),
    [appointments]
  );

  const monthTitle = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="h-full flex flex-col">
      {/* Calendar Header */}
      <div className="shrink-0 px-3.5 lg:px-6 pt-4 pb-2.5 space-y-2.5 border-b border-[var(--os-line)]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <div>
              <h1 className="text-[26px] lg:text-[30px] font-extrabold text-[var(--os-ink)] tracking-tight leading-tight">
                Schedule
              </h1>
              <p className="text-sm text-[var(--os-ink-soft)] mt-0.5">
                {monthTitle} · {dayAppointments.length} booked on{' '}
                <span className="font-mono text-[var(--os-coral)]">{selectedDate}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Prev / Today / Next */}
            <div className="flex items-center glass-card rounded-xl p-0.5">
              <button
                type="button"
                onClick={() => shiftDate(viewSpan === 'month' ? -30 : viewSpan === 'week' ? -7 : -1)}
                aria-label="Previous"
                className="p-1.5 rounded-lg text-[var(--os-ink-2)] hover:text-[var(--os-ink)]"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSelectedDate(getOffsetDateISO(0))}
                className="px-2 py-1 text-[10px] font-bold text-[var(--os-coral)]"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => shiftDate(viewSpan === 'month' ? 30 : viewSpan === 'week' ? 7 : 1)}
                aria-label="Next"
                className="p-1.5 rounded-lg text-[var(--os-ink-2)] hover:text-[var(--os-ink)]"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Day / Week / Month Switcher */}
            <div className="flex glass-card rounded-xl p-0.5">
              {(['day', 'week', 'month'] as const).map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setViewSpan(sp)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase transition ${
                    viewSpan === sp ? 'gemini-btn' : 'text-[var(--os-ink-soft)] hover:text-[var(--os-ink)]'
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setBookOpen(true)}
              className="px-3 py-1.5 rounded-xl gemini-gold-btn font-bold text-xs flex items-center gap-1 active:scale-95 transition"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Book
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar items-center">
          {['ALL', 'Chair 1', 'Chair 2', 'Chair 3'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setChairFilter(c)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold border transition shrink-0 ${
                chairFilter === c
                  ? 'gemini-btn border-transparent'
                  : 'glass-card text-[var(--os-ink-soft)] border-[var(--os-line)]'
              }`}
            >
              {c === 'ALL' ? 'All Chairs' : c}
            </button>
          ))}
          <select
            value={staffFilter}
            onChange={(e) => setStaffFilter(e.target.value)}
            className="px-2.5 py-1 rounded-lg glass-card text-[10px] font-semibold text-[var(--os-coral)] shrink-0"
          >
            <option value="ALL">All Doctors & Nurses</option>
            {RBA_OFFICERS.map((o) => (
              <option key={o} value={o.split(' (')[0]}>
                {o.split(' (')[0]}
              </option>
            ))}
            {RBA_NURSES.map((n) => (
              <option key={n} value={n.split(' (')[0]}>
                {n.split(' (')[0]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Calendar Body */}
      <div className="flex-1 overflow-y-auto px-3.5 lg:px-6 py-3 no-scrollbar space-y-3">
        {/* Pending Patient Self-Booking Approval Queue */}
        {pendingRequests.length > 0 && (
          <div className="p-3 rounded-2xl glass-card-glow border-amber-500/40 space-y-2">
            <p className="text-xs font-extrabold text-[#92400e]">
              Pending Patient Requests ({pendingRequests.length}) — Nurse / Doctor Approval
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {pendingRequests.map((req) => {
                const pat = patients.find((p) => p.id === req.patientId);
                const confirmMsg = `Confirmed: Your RBA Dental appointment on ${req.date} at ${req.time} (${req.procedure}) with ${req.officer.split(' (')[0]} is APPROVED. Please scan the Door QR when you arrive.`;
                return (
                  <div
                    key={req.id}
                    className="p-2.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-[var(--os-ink)]">
                          {pat ? `${pat.rank ? `${pat.rank} ` : ''}${pat.name}` : 'Patient'} •{' '}
                          <span className="font-mono text-[#92400e]">
                            {req.date} {req.time}
                          </span>
                        </p>
                        <p className="text-[10px] text-[var(--os-ink-soft)]">
                          {req.procedure} • {req.officer.split(' (')[0]}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(req.id, 'cancelled')}
                        title="Decline Request"
                        className="p-1 rounded-lg bg-[#fee2e2] text-[#991b1b]"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <button
                        type="button"
                        onClick={() => updateAppointmentStatus(req.id, 'scheduled')}
                        className="px-2.5 py-1.5 rounded-lg bg-[#166534] text-white font-bold text-[10px] flex items-center gap-1 active:scale-95"
                      >
                        <Check className="w-3 h-3" />
                        Approve
                      </button>
                      {pat && (
                        <>
                          <a
                            href={buildTelegramUrl(pat.telegramHandle ?? '', confirmMsg)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-2.5 py-1.5 rounded-lg gemini-btn font-bold text-[10px] flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" />
                            Telegram
                          </a>
                          <a
                            href={buildEmailUrl(
                              pat.email ?? '',
                              `RBA Dental Appointment Confirmed (${req.date} ${req.time})`,
                              confirmMsg
                            )}
                            className="px-2.5 py-1.5 rounded-lg glass-card font-bold text-[10px] text-[var(--os-ink)] flex items-center gap-1"
                          >
                            <Mail className="w-3 h-3 text-[#92400e]" />
                            Email
                          </a>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {/* DAY VIEW — Chair-Column Hour Grid (Desktop) + Hour Timeline (Mobile) */}
        {viewSpan === 'day' && (
          <>
            {/* Desktop 3-Chair Hour Grid */}
            <div className="hidden lg:block glass-card rounded-2xl overflow-hidden">
              {/* Column Headers */}
              <div className="grid grid-cols-[72px_1fr_1fr_1fr] border-b border-[var(--os-line)] bg-[var(--os-card-2)]">
                <div className="p-2.5 text-[10px] font-bold uppercase text-[var(--os-ink-soft)] text-center">
                  Hour
                </div>
                {CHAIRS.map((ch) => (
                  <div
                    key={ch}
                    className="p-2.5 text-xs font-bold text-[var(--os-ink)] border-l border-[var(--os-line)] text-center"
                  >
                    {ch}
                  </div>
                ))}
              </div>

              {/* Hour Rows */}
              {HOURS.map((hr) => {
                const hrPrefix = hr.slice(0, 2);
                const isNowHour = String(new Date().getHours()).padStart(2, '0') === hrPrefix;
                return (
                  <div
                    key={hr}
                    className={`grid grid-cols-[72px_1fr_1fr_1fr] border-b border-[var(--os-line)] min-h-[64px] relative ${
                      isNowHour ? 'bg-[var(--os-coral-soft)]/35' : ''
                    }`}
                  >
                    <div className="p-2 text-[11px] font-mono font-semibold text-[var(--os-ink-soft)] text-center border-r border-[var(--os-line)] flex flex-col items-center justify-start gap-1">
                      <span>{hr}</span>
                      {isNowHour && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[var(--os-coral)] text-white text-[8px] font-extrabold tracking-wider">
                          NOW
                        </span>
                      )}
                    </div>
                    {CHAIRS.map((ch) => {
                      const slotApts = dayAppointments.filter(
                        (a) => a.chair === ch && a.time.startsWith(hrPrefix)
                      );
                      return (
                        <div
                          key={ch}
                          className="p-1.5 border-l border-[var(--os-line)] flex flex-col gap-1 group relative"
                        >
                          {slotApts.length === 0 ? (
                            <button
                              type="button"
                              onClick={() => openQuickBookAt(hr, ch)}
                              className="w-full h-full min-h-[48px] rounded-xl border border-dashed border-transparent hover:border-[var(--os-line-2)] hover:bg-sky-500/8 text-[10px] text-transparent hover:text-[var(--os-coral)] flex items-center justify-center gap-1 transition"
                            >
                              <Plus className="w-3 h-3" /> Book {hr}
                            </button>
                          ) : (
                            slotApts.map((apt) => {
                              const pat = patients.find((p) => p.id === apt.patientId);
                              const st = STATUS_STYLE[apt.status];
                              const isEmergency = apt.priority === 'Field Emergency';
                              return (
                                <button
                                  key={apt.id}
                                  type="button"
                                  onClick={() => setActiveAptId(apt.id)}
                                  className={`w-full p-2 rounded-xl border text-left transition active:scale-98 ${
                                    isEmergency
                                      ? 'bg-rose-500/18 border-rose-400/50'
                                      : st.card
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-1">
                                    <span className="text-[11px] font-bold text-[var(--os-ink)] truncate">
                                      {apt.time} • {pat ? `${pat.rank} ${pat.name}` : 'Patient'}
                                    </span>
                                    <span
                                      className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase border shrink-0 ${st.badge}`}
                                    >
                                      {st.label}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-[var(--os-ink-2)] truncate mt-0.5">
                                    {apt.procedure}
                                    {apt.toothFdi ? ` (#${apt.toothFdi})` : ''} •{' '}
                                    {apt.officer.split(' (')[0]}
                                  </p>
                                </button>
                              );
                            })
                          )}
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Mobile Hour-by-Hour Timeline */}
            <div className="lg:hidden space-y-2">
              {HOURS.map((hr) => {
                const hrPrefix = hr.slice(0, 2);
                const slotApts = dayAppointments.filter((a) => a.time.startsWith(hrPrefix));
                return (
                  <div key={hr} className="flex gap-2.5 items-stretch">
                    <div className="w-12 shrink-0 pt-2 text-[11px] font-mono font-bold text-[var(--os-ink-soft)]">
                      {hr}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1.5 pb-2 border-b border-[var(--os-line)]">
                      {slotApts.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => openQuickBookAt(hr)}
                          className="w-full py-2 px-3 rounded-xl border border-dashed border-[var(--os-line)] text-[10px] text-[var(--os-ink-soft)] hover:text-[var(--os-coral)] hover:border-[var(--os-line-2)] text-left flex items-center justify-between transition"
                        >
                          <span>Open slot</span>
                          <span className="text-[var(--os-coral)] font-semibold">+ Book</span>
                        </button>
                      ) : (
                        slotApts.map((apt) => {
                          const pat = patients.find((p) => p.id === apt.patientId);
                          const st = STATUS_STYLE[apt.status];
                          const isEmergency = apt.priority === 'Field Emergency';
                          return (
                            <button
                              key={apt.id}
                              type="button"
                              onClick={() => setActiveAptId(apt.id)}
                              className={`w-full p-2.5 rounded-2xl border text-left transition active:scale-98 ${
                                isEmergency
                                  ? 'bg-rose-500/18 border-rose-400/50'
                                  : st.card
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-bold text-[var(--os-ink)] truncate">
                                  {apt.time} • {pat ? `${pat.rank} ${pat.name}` : 'Patient'}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0 ${st.badge}`}
                                >
                                  {st.label}
                                </span>
                              </div>
                              <p className="text-[11px] text-[var(--os-ink-2)] truncate mt-0.5">
                                {apt.procedure}
                                {apt.toothFdi ? ` • #${apt.toothFdi}` : ''} • {apt.chair}
                              </p>
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* WEEK VIEW — 7-Day Columns */}
        {viewSpan === 'week' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-2">
            {weekDays.map((day) => {
              const apts = filteredAppointments
                .filter((a) => a.date === day.iso)
                .sort((a, b) => a.time.localeCompare(b.time));
              const isSelected = day.iso === selectedDate;
              return (
                <div
                  key={day.iso}
                  className={`p-2.5 rounded-2xl glass-card flex flex-col gap-2 min-h-[160px] ${
                    isSelected ? 'border-sky-400/60 ring-1 ring-sky-400/30' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate(day.iso);
                      setViewSpan('day');
                    }}
                    className="flex items-center justify-between pb-1.5 border-b border-[var(--os-line)] text-left"
                  >
                    <span className="text-xs font-bold text-[var(--os-ink)]">
                      {day.dayName} {day.dayNum}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-full bg-[var(--os-coral-soft)] text-[var(--os-coral)] text-[9px] font-bold">
                      {apts.length}
                    </span>
                  </button>
                  <div className="space-y-1.5 flex-1">
                    {apts.length === 0 ? (
                      <p className="text-[10px] text-[var(--os-ink-soft)] py-2">No bookings</p>
                    ) : (
                      apts.map((apt) => {
                        const pat = patients.find((p) => p.id === apt.patientId);
                        const st = STATUS_STYLE[apt.status];
                        return (
                          <button
                            key={apt.id}
                            type="button"
                            onClick={() => setActiveAptId(apt.id)}
                            className={`w-full p-2 rounded-xl border text-left ${st.card}`}
                          >
                            <p className="text-[10px] font-mono font-bold text-[var(--os-coral)]">
                              {apt.time}
                            </p>
                            <p className="text-[11px] font-bold text-[var(--os-ink)] truncate">
                              {pat ? `${pat.rank} ${pat.name.split(' ')[0]}` : 'Patient'}
                            </p>
                            <p className="text-[9px] text-[var(--os-ink-2)] truncate">{apt.procedure}</p>
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* MONTH VIEW — Full Monthly Calendar Grid */}
        {viewSpan === 'month' && (
          <div className="glass-card rounded-2xl p-3 space-y-2">
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase text-[var(--os-ink-soft)] pb-1">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {monthCells.map((cell, idx) => {
                if (!cell.iso) {
                  return <div key={`empty-${idx}`} className="h-16 lg:h-24 rounded-xl bg-white/2" />;
                }
                const dayApts = filteredAppointments.filter((a) => a.date === cell.iso);
                const hasEmergency = dayApts.some((a) => a.priority === 'Field Emergency');
                const isSelected = cell.iso === selectedDate;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => {
                      setSelectedDate(cell.iso!);
                      setViewSpan('day');
                    }}
                    className={`h-16 lg:h-24 p-1.5 rounded-xl border flex flex-col justify-between text-left transition hover:border-[var(--os-line-2)] ${
                      isSelected
                        ? 'bg-[var(--os-coral-soft)] border-sky-400'
                        : 'bg-white/4 border-[var(--os-line)]'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full">
                      <span className="text-xs font-bold text-[var(--os-ink)]">{cell.dayNum}</span>
                      {hasEmergency && (
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse-soft" />
                      )}
                    </div>
                    {dayApts.length > 0 && (
                      <div className="space-y-0.5 w-full overflow-hidden">
                        <span className="inline-block px-1.5 py-0.5 rounded bg-[var(--os-coral-soft)] text-[var(--os-coral)] text-[9px] font-bold">
                          {dayApts.length} appt{dayApts.length > 1 ? 's' : ''}
                        </span>
                        <p className="hidden lg:block text-[9px] text-[var(--os-ink-2)] truncate">
                          {dayApts[0].time} {dayApts[0].procedure}
                        </p>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Appointment Action Drawer (Clean, Clutter-Free) */}
      <BottomSheet
        open={Boolean(activeApt)}
        onClose={() => setActiveAptId(null)}
        title={
          activeAptPatient
            ? `${activeAptPatient.rank} ${activeAptPatient.name}`
            : 'Appointment Details'
        }
        subtitle={
          activeApt
            ? `${activeApt.date} • ${activeApt.time} (${activeApt.durationMin}m) • ${activeApt.chair}`
            : ''
        }
        headerBadge={
          activeApt && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                STATUS_STYLE[activeApt.status].badge
              }`}
            >
              {STATUS_STYLE[activeApt.status].label}
            </span>
          )
        }
      >
        {activeApt && activeAptPatient && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl glass-card space-y-1 text-xs">
              <p className="font-bold text-[var(--os-ink)]">
                {activeApt.procedure}
                {activeApt.toothFdi ? ` • Tooth #${activeApt.toothFdi}` : ''}
              </p>
              <p className="text-[var(--os-ink-soft)]">
                Doctor: <strong className="text-[var(--os-ink)]">{activeApt.officer}</strong>
              </p>
              {activeApt.nurse && (
                <p className="text-[var(--os-ink-soft)]">
                  Nurse: <strong className="text-[var(--os-ink)]">{activeApt.nurse}</strong>
                </p>
              )}
              {activeApt.checkedInVia === 'QR' && (
                <p className="text-[#166534] font-semibold flex items-center gap-1 pt-1">
                  <QrCode className="w-3.5 h-3.5" /> Checked in via Door QR
                </p>
              )}
              {activeApt.callLog && (
                <p className="text-[var(--os-coral)] text-[11px] pt-1">Call Log: {activeApt.callLog}</p>
              )}
              {activeApt.notes && (
                <p className="text-[#92400e] text-[11px] pt-1">{activeApt.notes}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  openPatientIn3D(activeAptPatient.id, activeApt.toothFdi);
                  setActiveAptId(null);
                }}
                className="py-2.5 rounded-xl glass-card font-bold text-xs text-[var(--os-coral)] flex items-center justify-center gap-1.5"
              >
                <Box className="w-4 h-4" />
                Open 3D Chart
              </button>

              {STATUS_STYLE[activeApt.status].next && (
                <button
                  type="button"
                  onClick={() =>
                    updateAppointmentStatus(activeApt.id, STATUS_STYLE[activeApt.status].next!)
                  }
                  className="py-2.5 rounded-xl gemini-btn font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  {STATUS_STYLE[activeApt.status].next === 'completed' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <UserCheck className="w-4 h-4" />
                  )}
                  {STATUS_STYLE[activeApt.status].nextLabel}
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  logNurseCall(
                    activeApt.id,
                    `Confirmed by phone (${new Date().toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })})`
                  )
                }
                className="py-2 rounded-xl bg-[var(--os-coral-soft)] border border-[var(--os-coral)]/30 text-[var(--os-coral)] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Log Nurse Call
              </button>

              <a
                href={buildWhatsAppUrl(
                  activeAptPatient.phone,
                  `Hello ${activeAptPatient.rank} ${activeAptPatient.name}, reminder for your RBA Dental appointment on ${activeApt.date} at ${activeApt.time} (${activeApt.procedure}) with ${activeApt.officer.split(' (')[0]}. Please scan the Door QR upon arrival.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2 rounded-xl bg-[#dcfce7] border border-[#22c55e]/35 text-[#166534] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Reminder
              </a>
            </div>

            {/* Shift / Edit / Replace / Cancel Appointment Controls */}
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-[var(--os-line)]">
              <button
                type="button"
                onClick={() => {
                  setEditAptForm({
                    patientId: activeApt.patientId,
                    date: activeApt.date,
                    time: activeApt.time,
                    chair: activeApt.chair,
                    officer: activeApt.officer,
                    procedure: activeApt.procedure,
                  });
                  setEditAptOpen((v) => !v);
                }}
                className="py-2.5 rounded-xl glass-card border border-[var(--os-line)] text-[#92400e] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                {editAptOpen ? 'Close Shift / Edit' : 'Shift / Replace / Edit'}
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteAppointment(activeApt.id);
                  setEditAptOpen(false);
                  setActiveAptId(null);
                }}
                className="py-2.5 rounded-xl bg-[#fee2e2] border border-[#ef4444]/30 text-[#991b1b] text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Cancel &amp; Remove
              </button>
            </div>

            {editAptOpen && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateAppointment(activeApt.id, {
                    patientId: editAptForm.patientId,
                    date: editAptForm.date,
                    time: editAptForm.time,
                    chair: editAptForm.chair,
                    officer: editAptForm.officer,
                    procedure: editAptForm.procedure,
                  });
                  setEditAptOpen(false);
                }}
                className="p-3 rounded-2xl glass-card space-y-2 text-xs"
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#92400e]">
                  Shift Time / Replace Patient / Edit Chair
                </p>
                <select
                  value={editAptForm.patientId}
                  onChange={(e) => setEditAptForm((f) => ({ ...f, patientId: e.target.value }))}
                  className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.rank ? `${p.rank} ` : ''}{p.name} ({p.serviceNo})
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={editAptForm.date}
                    onChange={(e) => setEditAptForm((f) => ({ ...f, date: e.target.value }))}
                    className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                  />
                  <select
                    value={editAptForm.time}
                    onChange={(e) => setEditAptForm((f) => ({ ...f, time: e.target.value }))}
                    className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                  >
                    {HOURS.map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={editAptForm.chair}
                    onChange={(e) =>
                      setEditAptForm((f) => ({ ...f, chair: e.target.value as typeof f.chair }))
                    }
                    className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                  >
                    {CHAIRS.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <select
                    value={editAptForm.officer}
                    onChange={(e) => setEditAptForm((f) => ({ ...f, officer: e.target.value }))}
                    className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                  >
                    {RBA_OFFICERS.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <select
                  value={editAptForm.procedure}
                  onChange={(e) => setEditAptForm((f) => ({ ...f, procedure: e.target.value }))}
                  className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                >
                  {RBA_CLINICAL_PROCEDURES.map((pr) => (
                    <option key={pr} value={pr}>{pr}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl gemini-btn text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  Save Shifted / Updated Schedule
                </button>
              </form>
            )}
          </div>
        )}
      </BottomSheet>

      {/* Quick-Book Bottom Sheet */}
      <BottomSheet
        open={bookOpen}
        onClose={() => setBookOpen(false)}
        title="New Dental Booking"
        subtitle={`Scheduling for ${selectedDate}`}
      >
        <form onSubmit={handleBook} className="space-y-3">
          <div>
            <label className="block text-[10px] font-semibold uppercase text-[var(--os-ink-soft)] mb-1">
              Patient (RBA Personnel / Family)
            </label>
            <select
              value={patientId}
              onChange={(e) => setPatientId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.rank} {p.name} ({p.serviceNo})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[var(--os-ink-soft)] mb-1">
                Time
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[var(--os-ink-soft)] mb-1">
                Duration
              </label>
              <select
                value={durationMin}
                onChange={(e) => setDurationMin(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
              >
                <option value={30}>30 mins</option>
                <option value={45}>45 mins</option>
                <option value={60}>60 mins</option>
                <option value={90}>90 mins</option>
              </select>
            </div>
          </div>

          {hasConflict && (
            <div className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#fee2e2] border border-[#ef4444]/35 text-[11px] text-[#991b1b]">
              <AlertCircle className="w-4 h-4 text-[#dc2626] shrink-0" />
              <span>{chair} already has a booking at {time}.</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[var(--os-ink-soft)] mb-1">
                Chair
              </label>
              <select
                value={chair}
                onChange={(e) => setChair(e.target.value as typeof chair)}
                className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
              >
                {CHAIRS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[var(--os-ink-soft)] mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as AppointmentPriority)}
                className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
                <option value="Field Emergency">Field Emergency</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-[10px] font-semibold uppercase text-[var(--os-ink-soft)] mb-1">
                Procedure
              </label>
              <select
                value={procedure}
                onChange={(e) => setProcedure(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
              >
                {RBA_CLINICAL_PROCEDURES.map((proc) => (
                  <option key={proc} value={proc}>
                    {proc}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-[var(--os-ink-soft)] mb-1">
                Tooth (FDI)
              </label>
              <input
                type="number"
                placeholder="e.g. 36"
                value={toothFdi}
                onChange={(e) => setToothFdi(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase text-[var(--os-ink-soft)] mb-1">
              Dental Officer
            </label>
            <select
              value={officer}
              onChange={(e) => setOfficer(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            >
              {RBA_OFFICERS.map((off) => (
                <option key={off} value={off}>
                  {off}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Clinical notes / evacuation unit..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-xl gemini-btn font-bold text-xs active:scale-98 transition"
          >
            Confirm Booking
          </button>
        </form>
      </BottomSheet>
    </div>
  );
};
