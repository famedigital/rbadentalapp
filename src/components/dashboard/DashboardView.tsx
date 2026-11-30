import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Box,
  Building2,
  CalendarDays,
  ClipboardPlus,
  Clock,
  ShieldCheck,
  Sliders,
  Sparkles,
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

  const [modalPatientId, setModalPatientId] = useState<string | null>(null);

  const today = getTodayISO();
  const todayApts = appointments
    .filter((a) => a.date === today && a.status !== 'cancelled')
    .sort((a, b) => a.time.localeCompare(b.time));

  const inChairCount = todayApts.filter(
    (a) => a.status === 'in-chair' || a.status === 'checked-in'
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

  return (
    <div className="h-full overflow-y-auto px-3.5 lg:px-6 py-4 space-y-4 no-scrollbar">
      {/* Gemini-Style Hero Command Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-sky-300" />
            <h1 className="text-base lg:text-lg font-extrabold gemini-text">
              Command Dashboard
            </h1>
          </div>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Royal Bhutan Army Dental Hospital • {today}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('patients')}
          className="px-3 py-1.5 rounded-2xl glass-card text-[11px] font-semibold text-sky-200 flex items-center gap-1.5 active:scale-95 transition hover:border-sky-400/40"
        >
          <Users className="w-3.5 h-3.5 text-sky-300" />
          {patients.length} Patients
        </button>
      </div>

      {/* Live Clinic KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className="p-3.5 rounded-2xl glass-card-glow text-left active:scale-98 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
              Chair Queue
            </span>
            <Activity className="w-4 h-4 text-sky-300 group-hover:scale-110 transition" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-1.5">{inChairCount}</p>
          <p className="text-[10px] text-slate-400">In-chair / Checked-in</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className="p-3.5 rounded-2xl glass-card text-left active:scale-98 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300">
              Today's Bookings
            </span>
            <CalendarDays className="w-4 h-4 text-indigo-300 group-hover:scale-110 transition" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-1.5">{todayApts.length}</p>
          <p className="text-[10px] text-slate-400">Across 3 dental chairs</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('schedule')}
          className="p-3.5 rounded-2xl glass-card border-rose-400/25 text-left active:scale-98 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-300">
              Emergencies
            </span>
            <AlertTriangle className="w-4 h-4 text-rose-400 group-hover:scale-110 transition" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-1.5">{emergencyCount}</p>
          <p className="text-[10px] text-slate-400">Field evacuations today</p>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('patients')}
          className="p-3.5 rounded-2xl glass-card border-emerald-400/25 text-left active:scale-98 transition group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              Class 1 Ready
            </span>
            <ShieldCheck className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition" />
          </div>
          <p className="text-2xl font-extrabold text-white mt-1.5">
            {class1Count}/{patients.length}
          </p>
          <p className="text-[10px] text-slate-400">Deployable personnel</p>
        </button>
      </div>

      {/* Desktop 2-Col / Mobile Stack */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Active Patient Multi-Department File Card */}
        <div className="lg:col-span-6 p-4 rounded-3xl glass-card-glow space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-widest text-sky-300">
                Active Patient File
              </span>
              <h2 className="text-base font-extrabold text-white truncate mt-0.5">
                {activePatient.rank} {activePatient.name}
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                {activePatient.serviceNo} • {activePatient.unit}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-300 border border-amber-400/35 text-[10px] font-bold shrink-0">
              {activePatient.readinessClass}
            </span>
          </div>

          {/* Multi-Department & Reports Summary */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-sm font-extrabold text-amber-300">{activeTeethFindings}</p>
              <p className="text-[10px] text-slate-400">3D Findings</p>
            </div>
            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-sm font-extrabold text-sky-300">
                {activeDeptsCount + (activePatient.ortho ? 1 : 0)}
              </p>
              <p className="text-[10px] text-slate-400">Active Depts</p>
            </div>
            <div className="p-2.5 rounded-2xl bg-white/5 border border-white/10">
              <p className="text-sm font-extrabold text-emerald-300">{activeReportsCount}</p>
              <p className="text-[10px] text-slate-400">Reports / Photos</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={openQuickLog}
              className="py-2.5 rounded-2xl gemini-gold-btn font-bold text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <ClipboardPlus className="w-3.5 h-3.5" />
              + Log Visit
            </button>
            <button
              type="button"
              onClick={() => openPatientIn3D(activePatient.id)}
              className="py-2.5 rounded-2xl gemini-btn font-bold text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <Box className="w-3.5 h-3.5" />
              3D Chart
            </button>
            <button
              type="button"
              onClick={() => openPatientInDepartment(activePatient.id, 'Endodontics')}
              className="py-2.5 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/12 text-slate-100 font-semibold text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <Building2 className="w-3.5 h-3.5 text-amber-300" />
              Depts
            </button>
            <button
              type="button"
              onClick={() => openPatientInOrtho(activePatient.id)}
              className="py-2.5 rounded-2xl bg-white/8 hover:bg-white/12 border border-white/12 text-slate-100 font-semibold text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <Sliders className="w-3.5 h-3.5 text-sky-300" />
              Ortho
            </button>
          </div>
        </div>

        {/* Up Next in Today's Schedule */}
        <div className="lg:col-span-6 space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-sky-300" />
              Up Next Today
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className="text-[11px] font-semibold text-sky-300 flex items-center gap-0.5 hover:text-sky-200"
            >
              Full Schedule <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-2">
            {todayApts.slice(0, 5).map((apt) => {
              const pat = patients.find((p) => p.id === apt.patientId);
              return (
                <div
                  key={apt.id}
                  onClick={() => {
                    if (!pat) return;
                    setActivePatient(pat.id);
                    setModalPatientId(pat.id);
                  }}
                  className="p-3 rounded-2xl glass-card flex items-center justify-between gap-2.5 hover:border-sky-400/45 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="px-2.5 py-1 rounded-xl bg-sky-500/15 border border-sky-400/25 text-[11px] font-mono font-bold text-sky-200 shrink-0">
                      {apt.time}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-100 truncate">
                        {pat ? `${pat.rank} ${pat.name}` : 'Patient'}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {apt.procedure} • {apt.chair}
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
                        className="px-2.5 py-1.5 rounded-xl glass-card border border-white/15 text-[10px] font-bold text-slate-200 hover:border-sky-400/45 cursor-pointer"
                      >
                        Patient 360
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openPatientIn3D(pat.id, apt.toothFdi);
                        }}
                        className="px-3 py-1.5 rounded-xl gemini-btn text-[10px] font-bold active:scale-95 transition cursor-pointer"
                      >
                        Open 3D
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quick-Launch Any Department */}
      <div className="space-y-2 pb-3">
        <h3 className="text-xs font-bold text-slate-300">Quick-Launch Department</h3>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => openPatientInOrtho(activePatient.id)}
            className="px-3 py-1.5 rounded-full gemini-btn text-[11px] font-bold active:scale-95 transition"
          >
            Orthodontics (ABO/IOTN)
          </button>
          {QUICK_DEPTS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => openPatientInDepartment(activePatient.id, d.id)}
              className="px-3 py-1.5 rounded-full glass-card text-[11px] font-semibold text-slate-200 hover:text-white hover:border-sky-400/35 active:scale-95 transition"
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      <Patient360Modal
        open={Boolean(modalPatientId)}
        patientId={modalPatientId}
        onClose={() => setModalPatientId(null)}
      />
    </div>
  );
};
