import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Box,
  Building2,
  ClipboardPlus,
  Clock,
  ShieldCheck,
  Sliders,
  Users,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { getTodayISO } from '../../data/seedData';
import { Patient360Modal } from '../patients/Patient360Modal';
import type { DentalDepartment } from '../../types/dental';

const QUICK_DEPTS: Array<{ id: DentalDepartment; label: string }> = [
  { id: 'Endodontics', label: 'Endodontics' },
  { id: 'Oral Surgery (OMFS)', label: 'Oral Surgery' },
  { id: 'Prosthodontics', label: 'Prosthodontics' },
  { id: 'Implantology', label: 'Implantology' },
  { id: 'Periodontics', label: 'Periodontics' },
  { id: 'Pediatric & Family', label: 'Pediatric' },
  { id: 'Restorative', label: 'Restorative' },
  { id: 'Oral Radiology', label: 'Radiology' },
  { id: 'Military Readiness', label: 'RBA Readiness' },
];

function greetingForNow(d = new Date()) {
  const h = d.getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export const DashboardView: React.FC = () => {
  const patients = useDentalStore((s) => s.patients);
  const appointments = useDentalStore((s) => s.appointments);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const setActivePatient = useDentalStore((s) => s.setActivePatient);
  const setActiveTab = useDentalStore((s) => s.setActiveTab);
  const openPatientIn3D = useDentalStore((s) => s.openPatientIn3D);
  const openPatientInDepartment = useDentalStore((s) => s.openPatientInDepartment);
  const openPatientInOrtho = useDentalStore((s) => s.openPatientInOrtho);
  const openQuickLog = useDentalStore((s) => s.openQuickLog);
  const currentRole = useDentalStore((s) => s.currentRole);
  const selectedDepartment = useDentalStore((s) => s.selectedDepartment);
  const setClinicTool = useDentalStore((s) => s.setClinicTool);

  const [modalPatientId, setModalPatientId] = useState<string | null>(null);

  const today = getTodayISO();
  const todayLabel = useMemo(() => {
    try {
      return new Date(`${today}T12:00:00`).toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return today;
    }
  }, [today]);

  const todayApts = appointments
    .filter((a) => a.date === today && a.status !== 'cancelled')
    .sort((a, b) => a.time.localeCompare(b.time));

  const inChairCount = todayApts.filter(
    (a) => a.status === 'in-chair' || a.status === 'checked-in'
  ).length;
  const stillToCome = todayApts.filter(
    (a) => a.status === 'scheduled' || a.status === 'pending-approval'
  ).length;
  const emergencyCount = todayApts.filter((a) => a.priority === 'Field Emergency').length;
  const class1Count = patients.filter((p) => p.readinessClass === 'Class 1').length;

  const activePatient = patients.find((p) => p.id === activePatientId) ?? patients[0];

  const activeTeethFindings = Object.values(activePatient.teeth).filter(
    (t) => t.status !== 'healthy'
  ).length;
  const activeReportsCount =
    (activePatient.snapshots?.length ?? 0) +
    (activePatient.photos?.length ?? 0) +
    activePatient.radiographs.length +
    activePatient.perioRecords.length +
    activePatient.soapNotes.length;
  const activeDeptsCount = new Set(
    (activePatient.specialtyRecords ?? []).map((r) => r.department)
  ).size;

  const firstName =
    currentRole === 'doctor'
      ? 'Doctor'
      : currentRole === 'nurse'
        ? 'Nurse'
        : currentRole === 'pharmacy'
          ? 'Pharmacist'
          : 'Team';

  const inRooms = todayApts.filter((a) => a.status === 'in-chair' || a.status === 'checked-in');

  return (
    <div className="h-full overflow-y-auto px-4 lg:px-6 py-3 space-y-3 no-scrollbar text-[var(--os-ink)]">
      {/* One greeting row — header no longer repeats Today / Doctor */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight leading-tight">
            {greetingForNow()}, {firstName}
          </h1>
          <p className="text-[12px] text-[var(--os-ink-soft)] mt-0.5 truncate">
            {todayLabel} · <strong className="text-[var(--os-ink)]">{selectedDepartment}</strong> · {todayApts.length} visits
            {stillToCome > 0 ? ` · ${stillToCome} still to come` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => openPatientInDepartment(activePatient.id, selectedDepartment)}
            className="os-btn-ghost text-[11px] !py-1.5 !px-3 inline-flex items-center gap-1"
          >
            <Building2 className="w-3.5 h-3.5 text-[var(--os-coral)]" />
            {selectedDepartment}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('patients')}
            className="os-btn-ghost text-[11px] !py-1.5 !px-3"
          >
            New patient
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className="os-btn-primary text-[11px] !py-1.5 !px-3"
          >
            Book a visit
          </button>
        </div>
      </header>

      {/* Doctor / Nurse Active Department Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)] shrink-0 mr-1">
          Dept:
        </span>
        {QUICK_DEPTS.map((dept) => {
          const active = selectedDepartment === dept.id;
          return (
            <button
              key={dept.id}
              type="button"
              onClick={() => {
                setClinicTool('departments', dept.id);
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition shrink-0 cursor-pointer ${
                active
                  ? 'bg-[var(--os-ink)] text-[var(--os-btn-ink)] border-transparent shadow-sm'
                  : 'bg-[var(--os-panel)] text-[var(--os-ink-soft)] border-[var(--os-line)] hover:text-[var(--os-ink)]'
              }`}
            >
              {dept.label}
            </button>
          );
        })}
      </div>

      {/* Compact KPI strip — not half the viewport */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('patients')}
          className="os-kpi os-kpi-peach text-left cursor-pointer active:scale-[0.99] flex items-baseline justify-between gap-2"
        >
          <span>
            <span className="block text-[10px] font-bold uppercase tracking-wide text-[var(--os-ink-soft)]">
              In care
            </span>
            <span className="text-[10px] text-[var(--os-ink-soft)]">Class 1 · {class1Count}</span>
          </span>
          <span className="text-2xl font-extrabold tabular-nums leading-none">{patients.length}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className="os-kpi os-kpi-mint text-left cursor-pointer active:scale-[0.99] flex items-baseline justify-between gap-2"
        >
          <span>
            <span className="block text-[10px] font-bold uppercase tracking-wide text-[var(--os-ink-soft)]">
              Visits
            </span>
            <span className="text-[10px] text-[var(--os-ink-soft)]">
              {inChairCount} in rooms · {stillToCome} up
            </span>
          </span>
          <span className="text-2xl font-extrabold tabular-nums leading-none">{todayApts.length}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className="os-kpi os-kpi-sand text-left cursor-pointer active:scale-[0.99] flex items-baseline justify-between gap-2"
        >
          <span>
            <span className="block text-[10px] font-bold uppercase tracking-wide text-[var(--os-ink-soft)]">
              Emergency
            </span>
            <span className="text-[10px] text-[var(--os-ink-soft)] flex items-center gap-1">
              <AlertTriangle className="w-3 h-3 text-[var(--os-coral)]" />
              Field priority
            </span>
          </span>
          <span className="text-2xl font-extrabold tabular-nums leading-none">{emergencyCount}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('patients')}
          className="os-kpi os-kpi-lilac text-left cursor-pointer active:scale-[0.99] flex items-baseline justify-between gap-2"
        >
          <span>
            <span className="block text-[10px] font-bold uppercase tracking-wide text-[var(--os-ink-soft)]">
              Ready
            </span>
            <span className="text-[10px] text-[var(--os-ink-soft)] flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-[var(--os-good)]" />
              Class 1
            </span>
          </span>
          <span className="text-2xl font-extrabold tabular-nums leading-none">
            {class1Count}
            <span className="text-sm font-bold text-[var(--os-ink-soft)]">/{patients.length}</span>
          </span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Active patient file */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--os-line)] bg-[var(--os-panel)] p-4 shadow-[var(--os-shadow)] space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--os-ink-soft)]">
                Active patient
              </p>
              <h2 className="text-lg font-extrabold truncate mt-0.5">
                {activePatient.rank} {activePatient.name}
              </h2>
              <p className="text-[12px] text-[var(--os-ink-soft)] truncate">
                {activePatient.serviceNo} · {activePatient.unit}
              </p>
            </div>
            <span className="os-chip shrink-0">{activePatient.readinessClass}</span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] p-2.5">
              <p className="text-sm font-extrabold">{activeTeethFindings}</p>
              <p className="text-[10px] text-[var(--os-ink-soft)]">3D findings</p>
            </div>
            <div className="rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] p-2.5">
              <p className="text-sm font-extrabold">
                {activeDeptsCount + (activePatient.ortho ? 1 : 0)}
              </p>
              <p className="text-[10px] text-[var(--os-ink-soft)]">Depts</p>
            </div>
            <div className="rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] p-2.5">
              <p className="text-sm font-extrabold">{activeReportsCount}</p>
              <p className="text-[10px] text-[var(--os-ink-soft)]">Media</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={openQuickLog}
              className="py-2.5 rounded-xl bg-[var(--os-coral)] text-white font-bold text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <ClipboardPlus className="w-3.5 h-3.5" />
              Log
            </button>
            <button
              type="button"
              onClick={() => openPatientIn3D(activePatient.id)}
              className="py-2.5 rounded-xl bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] font-bold text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <Box className="w-3.5 h-3.5" />
              3D
            </button>
            <button
              type="button"
              onClick={() => openPatientInDepartment(activePatient.id, 'Endodontics')}
              className="py-2.5 rounded-xl border border-[var(--os-line-2)] bg-[var(--os-card-2)] font-semibold text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              Depts
            </button>
            <button
              type="button"
              onClick={() => openPatientInOrtho(activePatient.id)}
              className="py-2.5 rounded-xl border border-[var(--os-line-2)] bg-[var(--os-card-2)] font-semibold text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <Sliders className="w-3.5 h-3.5" />
              Ortho
            </button>
          </div>
        </section>

        {/* Up next + in rooms */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[var(--os-coral)]" />
              Up next
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className="text-[12px] font-bold text-[var(--os-ink-soft)] flex items-center gap-0.5 hover:text-[var(--os-ink)] cursor-pointer"
            >
              Open the floor <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {inRooms.length > 0 && (
            <div className="rounded-2xl border border-[var(--os-line)] bg-[var(--os-panel)] p-3 shadow-[var(--os-shadow)]">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--os-ink-soft)] mb-2">
                In the rooms now
              </p>
              <div className="flex flex-wrap gap-2">
                {inRooms.slice(0, 6).map((apt) => {
                  const pat = patients.find((p) => p.id === apt.patientId);
                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => {
                        if (!pat) return;
                        setActivePatient(pat.id);
                        setModalPatientId(pat.id);
                      }}
                      className="os-chip cursor-pointer hover:border-[var(--os-ink)]"
                    >
                      <span className="w-5 h-5 rounded-md bg-[var(--os-tile-2)] text-[9px] font-extrabold flex items-center justify-center">
                        {(pat?.name ?? '?')
                          .split(' ')
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')}
                      </span>
                      {pat?.name.split(' ')[0] ?? 'Patient'} · {apt.chair}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="space-y-2">
            {todayApts.slice(0, 5).map((apt) => {
              const pat = patients.find((p) => p.id === apt.patientId);
              const isNow = apt.status === 'in-chair' || apt.status === 'checked-in';
              return (
                <div
                  key={apt.id}
                  onClick={() => {
                    if (!pat) return;
                    setActivePatient(pat.id);
                    setModalPatientId(pat.id);
                  }}
                  className="p-3 rounded-2xl border border-[var(--os-line)] bg-[var(--os-panel)] flex items-center justify-between gap-2.5 hover:border-[var(--os-line-2)] shadow-[var(--os-shadow)] transition cursor-pointer"
                  style={isNow ? { borderLeft: '3px solid var(--os-now)' } : undefined}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="px-2.5 py-1 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-[11px] font-mono font-bold shrink-0">
                      {apt.time}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">
                        {pat ? `${pat.rank} ${pat.name}` : 'Patient'}
                      </p>
                      <p className="text-[10px] text-[var(--os-ink-soft)] truncate">
                        {apt.procedure} · {apt.chair}
                      </p>
                    </div>
                  </div>
                  {pat && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePatient(pat.id);
                          setModalPatientId(pat.id);
                        }}
                        className="px-2.5 py-1.5 rounded-xl border border-[var(--os-line-2)] text-[10px] font-bold hover:bg-[var(--os-card-2)] cursor-pointer"
                      >
                        File
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openPatientIn3D(pat.id, apt.toothFdi);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] text-[10px] font-bold active:scale-95 transition cursor-pointer"
                      >
                        Open 3D
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {todayApts.length === 0 && (
              <p className="text-sm text-[var(--os-ink-soft)] py-6 text-center border border-dashed border-[var(--os-line-2)] rounded-2xl">
                No visits scheduled for today.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Quick-launch departments */}
      <section className="space-y-2 pb-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[var(--os-ink-soft)]" />
            Quick-launch department
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openPatientInOrtho(activePatient.id)}
            className="os-btn-primary text-[11px]"
          >
            Orthodontics (ABO/IOTN)
          </button>
          {QUICK_DEPTS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => openPatientInDepartment(activePatient.id, d.id)}
              className="os-btn-ghost text-[11px]"
            >
              {d.label}
            </button>
          ))}
        </div>
      </section>

      <Patient360Modal
        open={Boolean(modalPatientId)}
        patientId={modalPatientId}
        onClose={() => setModalPatientId(null)}
      />
    </div>
  );
};
