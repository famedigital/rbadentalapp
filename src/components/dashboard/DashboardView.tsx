import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Box,
  Building2,
  ClipboardPlus,
  Clock,
  ShieldCheck,
  Sliders,
  Sparkles,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { getTodayISO } from '../../data/seedData';
import { Patient360Modal } from '../patients/Patient360Modal';
import { LabReportModal } from '../lab/LabReportModal';
import { OpdFastFlow } from './OpdFastFlow';
import type { DentalDepartment, LabOrder } from '../../types/dental';

const QUICK_DEPTS: Array<{ id: DentalDepartment; label: string }> = [
  { id: 'Endodontics', label: 'Endodontics' },
  { id: 'Oral Surgery (OMFS)', label: 'Oral Surgery' },
  { id: 'Prosthodontics', label: 'Prosthodontics' },
  { id: 'Orthodontics', label: 'Orthodontics (ABO)' },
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
  const labOrders = useDentalStore((s) => s.labOrders);
  const followUps = useDentalStore((s) => s.followUps);
  const activeSpecialist = useDentalStore((s) => s.activeSpecialist);
  const verifyLabAndSendToPharmacy = useDentalStore((s) => s.verifyLabAndSendToPharmacy);
  const markFollowUpReviewed = useDentalStore((s) => s.markFollowUpReviewed);

  const [modalPatientId, setModalPatientId] = useState<string | null>(null);
  const [reportOrder, setReportOrder] = useState<LabOrder | null>(null);
  const [dashMode, setDashMode] = useState<'fast' | 'today' | 'specialty' | 'outcomes'>('fast');
  const [motherDept, setMotherDept] = useState<string>('Dental & Maxillofacial Wing');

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
    <div className="h-full overflow-y-auto px-3.5 lg:px-5 py-2 space-y-2 no-scrollbar text-[var(--os-ink)]">
      {/* Compact single-row command bar */}
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap min-w-0">
          <h1 className="text-base sm:text-lg font-extrabold tracking-tight leading-none">
            {greetingForNow()}, {firstName}
          </h1>
          <span className="text-[11px] text-[var(--os-ink-soft)] hidden sm:inline">
            · {todayLabel}
          </span>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--os-tile-2)] border border-[var(--os-line)] text-[10px] font-bold text-[#1f4d3a]">
            <select
              aria-label="Mother Department"
              value={motherDept}
              onChange={(e) => setMotherDept(e.target.value)}
              className="bg-transparent border-0 p-0 focus:outline-none cursor-pointer font-bold"
              title="Mother Department"
            >
              <option value="Dental & Maxillofacial Wing">Dental &amp; OMFS</option>
              <option value="General Medical OPD">Medical OPD</option>
              <option value="Surgical & Implant Wing">Surgical Wing</option>
              <option value="RBA Field Readiness">RBA Readiness</option>
            </select>
            <span>→</span>
            <select
              aria-label="Specialized Department"
              value={selectedDepartment}
              onChange={(e) => {
                const dept = e.target.value as DentalDepartment;
                setClinicTool(dept === 'Orthodontics' ? 'ortho' : 'departments', dept);
              }}
              className="bg-transparent border-0 p-0 focus:outline-none cursor-pointer font-extrabold text-[var(--os-ink)]"
              title="Specialized Department"
            >
              {QUICK_DEPTS.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          <div className="flex items-center gap-0.5 bg-[var(--os-panel)] border border-[var(--os-line)] rounded-full p-0.5">
            {[
              { id: 'fast' as const, label: 'Fast OPD', icon: Sparkles },
              { id: 'today' as const, label: 'Today', icon: Clock },
              { id: 'specialty' as const, label: `${selectedDepartment.split(' ')[0]} Dash`, icon: Stethoscope },
              { id: 'outcomes' as const, label: 'Outcomes', icon: BarChart3 },
            ].map((m) => {
              const Icon = m.icon;
              const active = dashMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setDashMode(m.id)}
                  className={`px-2 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition ${
                    active ? 'bg-[var(--os-ink)] text-[var(--os-btn-ink)]' : 'text-[var(--os-ink-soft)] hover:text-[var(--os-ink)]'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {m.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('patients')}
            className="os-btn-ghost text-[10px] !py-1 !px-2.5"
          >
            + Patient
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className="os-btn-primary text-[10px] !py-1 !px-2.5"
          >
            Book
          </button>
        </div>
      </header>

      {/* FAST OPD 1-SCREEN SMART FLOW (Default for Doctor & Nurse) */}
      {dashMode === 'fast' && <OpdFastFlow onOpenFile={(id) => setModalPatientId(id)} />}

      {/* SPECIALIZED DEPARTMENT DASHBOARD */}
      {dashMode === 'specialty' && (
        <section className="space-y-3 os-page-enter">
          <div className="p-4 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--os-coral)]">
                {motherDept} → Specialized Dashboard
              </span>
              <h2 className="text-lg font-extrabold text-[var(--os-ink)]">{selectedDepartment} Unit</h2>
              <p className="text-xs text-[var(--os-ink-soft)]">
                Dedicated specialist queue, clinical records, and chairside launchpad
              </p>
            </div>
            <button
              type="button"
              onClick={() => openPatientInDepartment(activePatient.id, selectedDepartment)}
              className="os-btn-primary text-xs inline-flex items-center gap-1.5"
            >
              <Stethoscope className="w-3.5 h-3.5" />
              Open {selectedDepartment} Tools
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7 p-4 rounded-2xl glass-card space-y-2.5">
              <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[var(--os-coral)]" />
                {selectedDepartment} Active Cases
              </p>
              {patients
                .filter(
                  (p) =>
                    (p.specialtyRecords ?? []).some((r) => r.department === selectedDepartment) ||
                    p.id === activePatient.id
                )
                .map((p) => {
                  const deptRecs = (p.specialtyRecords ?? []).filter(
                    (r) => r.department === selectedDepartment
                  );
                  return (
                    <div
                      key={p.id}
                      className="p-3 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--os-ink)] truncate">
                          {p.rank} {p.name} · <span className="font-mono text-[10px] text-[var(--os-ink-soft)]">{p.cid}</span>
                        </p>
                        <p className="text-[11px] text-[var(--os-ink-soft)] truncate">
                          {deptRecs[0]?.summary ?? `Ready for ${selectedDepartment} evaluation`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openPatientIn3D(p.id)}
                          className="px-2.5 py-1 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] text-[10px] font-bold cursor-pointer"
                        >
                          3D
                        </button>
                        <button
                          type="button"
                          onClick={() => openPatientInDepartment(p.id, selectedDepartment)}
                          className="px-2.5 py-1 rounded-lg bg-[var(--os-ink)] text-[var(--os-btn-ink)] text-[10px] font-bold cursor-pointer"
                        >
                          Open
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="lg:col-span-5 p-4 rounded-2xl glass-card space-y-2.5">
              <p className="text-xs font-extrabold text-[var(--os-ink)]">Unit Summary</p>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-xl bg-[var(--os-tile-1)]">
                  <p className="text-[10px] font-bold uppercase text-[#6e2a17]/75">Specialty Cases</p>
                  <p className="text-xl font-extrabold text-[#6e2a17]">
                    {patients.reduce(
                      (acc, p) =>
                        acc + (p.specialtyRecords ?? []).filter((r) => r.department === selectedDepartment).length,
                      0
                    )}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[var(--os-tile-2)]">
                  <p className="text-[10px] font-bold uppercase text-[#1f4d3a]/75">Today&apos;s Queue</p>
                  <p className="text-xl font-extrabold text-[#1f4d3a]">{todayApts.length}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openPatientInOrtho(activePatient.id)}
                className="w-full py-2 rounded-xl border border-[var(--os-line-2)] bg-[var(--os-card-2)] text-xs font-bold cursor-pointer"
              >
                Switch to Orthodontics (ABO/IOTN)
              </button>
            </div>
          </div>
        </section>
      )}

      {/* PACELY OUTCOMES & ANALYTICS DASHBOARD */}
      {dashMode === 'outcomes' && (
        <section className="space-y-3 os-page-enter pb-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            <div className="lg:col-span-7 p-4 rounded-2xl glass-card space-y-3">
              <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                <BarChart3 className="w-4 h-4 text-[var(--os-coral)]" />
                Caseload by Specialized Department (Pacely Outcomes)
              </p>
              <div className="space-y-2">
                {QUICK_DEPTS.slice(0, 6).map((d, idx) => {
                  const count = patients.reduce(
                    (sum, p) => sum + (p.specialtyRecords ?? []).filter((r) => r.department === d.id).length,
                    0
                  );
                  const pct = Math.min(100, Math.max(18, (count + (6 - idx)) * 12));
                  return (
                    <div key={d.id} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-semibold">
                        <span>{d.label}</span>
                        <span className="font-mono text-[var(--os-ink-soft)]">{count} logged</span>
                      </div>
                      <div className="h-2 rounded-full bg-[var(--os-card-2)] overflow-hidden">
                        <div className="h-full rounded-full bg-[var(--os-coral)]" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-5 p-4 rounded-2xl glass-card space-y-2.5">
              <p className="text-xs font-extrabold text-[var(--os-ink)]">Busiest Clinic Hours</p>
              <div className="grid grid-cols-5 gap-1.5">
                {['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map(
                  (hr) => {
                    const cnt = todayApts.filter((a) => a.time.startsWith(hr.slice(0, 2))).length;
                    return (
                      <div
                        key={hr}
                        className="p-2 rounded-xl text-center border border-[var(--os-line)]"
                        style={{
                          background:
                            cnt >= 2
                              ? 'rgba(217, 83, 42, 0.25)'
                              : cnt === 1
                                ? 'rgba(217, 83, 42, 0.12)'
                                : 'var(--os-card-2)',
                        }}
                      >
                        <p className="text-[10px] font-mono font-bold text-[var(--os-ink)]">{hr}</p>
                        <p className="text-xs font-extrabold text-[var(--os-coral)]">{cnt}</p>
                      </div>
                    );
                  }
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Compact KPI strip — Today Cockpit */}
      {dashMode === 'today' && (
      <>
      {/* Compact 1-line KPI strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTab('patients')}
          className="px-3 py-1.5 rounded-xl bg-[var(--os-tile-1)] border border-[var(--os-line)] text-left cursor-pointer flex items-center justify-between gap-2"
        >
          <span className="text-[11px] font-bold text-[#6e2a17]">In Care</span>
          <span className="text-sm font-extrabold tabular-nums text-[#6e2a17]">{patients.length}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className="px-3 py-1.5 rounded-xl bg-[var(--os-tile-2)] border border-[var(--os-line)] text-left cursor-pointer flex items-center justify-between gap-2"
        >
          <span className="text-[11px] font-bold text-[#1f4d3a]">
            Visits <span className="font-normal opacity-75">({inChairCount} in · {stillToCome} up)</span>
          </span>
          <span className="text-sm font-extrabold tabular-nums text-[#1f4d3a]">{todayApts.length}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className="px-3 py-1.5 rounded-xl bg-[var(--os-tile-3)] border border-[var(--os-line)] text-left cursor-pointer flex items-center justify-between gap-2"
        >
          <span className="text-[11px] font-bold text-[#664400] flex items-center gap-1">
            <AlertTriangle className="w-3 h-3 text-[var(--os-coral)]" />
            Emergency
          </span>
          <span className="text-sm font-extrabold tabular-nums text-[#664400]">{emergencyCount}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('patients')}
          className="px-3 py-1.5 rounded-xl bg-[#edf1f4] border border-[var(--os-line)] text-left cursor-pointer flex items-center justify-between gap-2"
        >
          <span className="text-[11px] font-bold text-[#1e3a5f] flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[var(--os-good)]" />
            Ready
          </span>
          <span className="text-sm font-extrabold tabular-nums text-[#1e3a5f]">
            {class1Count}/{patients.length}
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

      {/* Async 1:80 Review Queue: Lab Reports & Post-Med Patient Updates (Zero Door Queue!) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <section className="p-3.5 rounded-2xl glass-card space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-[var(--os-ink)]">
              Async Lab Reports Ready for Doctor Verification ({labOrders.filter((o) => o.status === 'results-entered').length})
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('lab')}
              className="text-[10px] font-bold text-[#1e3a5f] underline cursor-pointer"
            >
              Open Lab Dept →
            </button>
          </div>
          {labOrders.filter((o) => o.status === 'results-entered').length === 0 ? (
            <p className="text-[11px] text-[var(--os-ink-soft)]">All submitted lab reports verified.</p>
          ) : (
            labOrders
              .filter((o) => o.status === 'results-entered')
              .map((ord) => {
                const pat = patients.find((p) => p.id === ord.patientId);
                return (
                  <div
                    key={ord.id}
                    className="p-2.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--os-ink)]">
                        {ord.sampleId} · {pat ? `${pat.rank} ${pat.name}` : 'Patient'}
                      </span>
                      <span className="text-[10px] font-mono text-[#3730a3]">{ord.tests.join(', ')}</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {ord.readings.map((r) => (
                        <span
                          key={r.parameter}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                            r.flag === 'Normal' ? 'bg-[#dcfce7] text-[#166534]' : 'bg-[#fee2e2] text-[#991b1b]'
                          }`}
                        >
                          {r.parameter}: {r.value} {r.unit} ({r.flag})
                        </span>
                      ))}
                    </div>
                    {ord.labNotes && <p className="text-[10px] text-[var(--os-ink-soft)]">{ord.labNotes}</p>}
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setReportOrder(ord)}
                        className="px-2.5 py-1 rounded-lg bg-[#1e3a5f] text-white text-[10px] font-bold cursor-pointer"
                      >
                        View Report / PDF &amp; Write Rx
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          verifyLabAndSendToPharmacy(
                            ord.id,
                            'Verified asynchronously — cleared for Rx pickup without repeat OPD queue.',
                            {
                              medication: 'Amoxicillin 500mg + Ibuprofen 400mg',
                              dosage: '1 Cap + 1 Tab',
                              frequency: 'TID after meals',
                              duration: '5 Days',
                              instructions: 'Auto-pushed after Lab Report verification. Pick up directly at Pharmacy.',
                              prescriber: activeSpecialist,
                            }
                          )
                        }
                        className="px-2.5 py-1 rounded-lg bg-[#166534] text-white text-[10px] font-bold cursor-pointer"
                      >
                        ✓ Quick Verify &amp; Push Rx
                      </button>
                    </div>
                  </div>
                );
              })
          )}
        </section>

        <section className="p-3.5 rounded-2xl glass-card space-y-2">
          <h3 className="text-xs font-extrabold text-[var(--os-ink)]">
            Patient Post-Med Remote Updates ({followUps.filter((f) => !f.reviewedBy).length} unreviewed)
          </h3>
          {followUps.length === 0 ? (
            <p className="text-[11px] text-[var(--os-ink-soft)]">No remote patient updates yet.</p>
          ) : (
            followUps.slice(0, 3).map((fu) => {
              const pat = patients.find((p) => p.id === fu.patientId);
              return (
                <div
                  key={fu.id}
                  className="p-2.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--os-ink)]">
                      {pat ? `${pat.rank} ${pat.name}` : 'Patient'} ·{' '}
                      <span
                        className={
                          fu.feeling === 'Better'
                            ? 'text-[#166534]'
                            : fu.feeling === 'Worse'
                            ? 'text-[#991b1b]'
                            : 'text-[#92400e]'
                        }
                      >
                        {fu.feeling} (Pain {fu.painScore}/10)
                      </span>
                    </p>
                    <p className="text-[11px] text-[var(--os-ink-2)]">{fu.note}</p>
                    <p className="text-[9px] font-mono text-[var(--os-ink-soft)]">{fu.date}</p>
                  </div>
                  {fu.reviewedBy ? (
                    <span className="px-2 py-0.5 rounded-full bg-[#dcfce7] text-[#166534] text-[9px] font-bold shrink-0">
                      ✓ Reviewed
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => markFollowUpReviewed(fu.id, activeSpecialist)}
                      className="px-2.5 py-1 rounded-lg bg-[#1b1a18] text-white text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Mark Reviewed
                    </button>
                  )}
                </div>
              );
            })
          )}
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
      </>
      )}

      <Patient360Modal
        open={Boolean(modalPatientId)}
        patientId={modalPatientId}
        onClose={() => setModalPatientId(null)}
      />

      <LabReportModal
        order={reportOrder}
        onClose={() => setReportOrder(null)}
        allowDoctorVerify
      />
    </div>
  );
};
