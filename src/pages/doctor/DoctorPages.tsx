import { lazy, Suspense, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { IdentityStrip } from '../../components/hm/IdentityStrip';
import { ExpressLogSheet } from '../../components/clinical/ExpressLogSheet';
import { useHospitalStore } from '../../store/useHospitalStore';
import { useSessionStore } from '../../store/useSessionStore';
import { ScheduleView } from '../../components/schedule/ScheduleView';
import { PatientsView } from '../../components/patients/PatientsView';
import { Patient360Modal } from '../../components/patients/Patient360Modal';

const ChartView = lazy(() =>
  import('../../components/dental3d/ChartView').then((m) => ({
    default: m.ChartView,
  }))
);

const DEPT_CONFIG: Record<
  string,
  {
    title: string;
    subtitle: string;
    focusLabel: string;
    focusValue: string;
    accentClass: string;
    shortcuts: Array<{ label: string; to: string }>;
  }
> = {
  endo: {
    title: 'Endodontics Specialist Dashboard',
    subtitle: 'Root Canal Therapy • Apex Locator • Pulp Vitality & Obturation',
    focusLabel: 'Active RCT / Pulpitis',
    focusValue: 'Apex & 3D Canal Ready',
    accentClass: 'text-emerald-300',
    shortcuts: [
      { label: 'Open 3D Endo Chart', to: '../chart' },
      { label: 'Chair Schedule', to: '../board' },
    ],
  },
  omfs: {
    title: 'Oral & Maxillofacial Surgery (OMFS) Dashboard',
    subtitle: 'Guided Implants • Impactions • IAN Nerve Clearance • Trauma',
    focusLabel: 'Surgical & Implant Queue',
    focusValue: 'CBCT + Guided Surgery',
    accentClass: 'text-rose-300',
    shortcuts: [
      { label: 'Guided Implant 3D', to: '../chart' },
      { label: 'Consents & Readiness', to: '../pms/consents' },
    ],
  },
  prostho: {
    title: 'Prosthodontics & Lab Dashboard',
    subtitle: 'Crowns • Bridges • Vita Shade Matrix • Prostho Lab Tickets',
    focusLabel: 'Crown / Bridge Lab Cases',
    focusValue: 'Shade & Try-In Tracking',
    accentClass: 'text-sky-300',
    shortcuts: [
      { label: '3D Restorative Chart', to: '../chart' },
      { label: 'Lab Cases (PMS)', to: '../pms/lab' },
    ],
  },
  ortho: {
    title: 'Orthodontics (ABO-OGS) Specialist Dashboard',
    subtitle: '3D Study Models • Ceph Analysis • Braces & Aligners • Recalls',
    focusLabel: 'ABO-OGS & Recall Queue',
    focusValue: '6-View 3D Study Models',
    accentClass: 'text-amber-300',
    shortcuts: [
      { label: 'Ortho 3D Studio', to: '../pms' },
      { label: 'Recall Schedule', to: '../board' },
    ],
  },
};

export function DoctorDashboard() {
  const { deptSlug } = useParams();
  const navigate = useNavigate();
  const session = useSessionStore((s) => s.session);
  const encounters = useHospitalStore((s) => s.encounters);
  const patients = useHospitalStore((s) => s.patients);
  const setActive = useHospitalStore((s) => s.setActivePatient);
  const openLog = useHospitalStore((s) => s.openExpressLog);
  const [modalTarget, setModalTarget] = useState<{ id: string; name: string } | null>(null);

  const activeDept = deptSlug ?? session?.departmentKey ?? 'endo';
  const [selectedDept, setSelectedDept] = useState<string>(activeDept);
  const effectiveDept = deptSlug ?? selectedDept;
  const cfg = DEPT_CONFIG[effectiveDept] ?? DEPT_CONFIG.endo;
  const queue = encounters.filter(
    (e) =>
      e.status !== 'completed' &&
      e.status !== 'cancelled' &&
      e.departmentKey === effectiveDept
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={`text-[11px] font-bold uppercase tracking-wider ${cfg.accentClass}`}>
            {effectiveDept.toUpperCase()} SPECIALIST WORKSPACE
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">{cfg.title}</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">{cfg.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {cfg.shortcuts.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => navigate(s.to)}
              className="px-3 py-2 rounded-xl glass-card border border-white/15 text-xs font-bold text-slate-200 hover:border-sky-400/50 cursor-pointer"
            >
              {s.label}
            </button>
          ))}
          <button type="button" className="hm-btn text-xs" onClick={openLog}>
            + Express Log
          </button>
        </div>
      </div>

      {/* Specialist Department Switcher */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {(['endo', 'omfs', 'prostho', 'ortho'] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => {
              setSelectedDept(d);
              if (session) {
                navigate(`/app/${session.organization.slug}/${session.facility.slug}/doctor/${d}/dashboard`);
              }
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border shrink-0 cursor-pointer transition ${
              effectiveDept === d
                ? 'gemini-btn border-transparent'
                : 'glass-card text-slate-300 border-white/10'
            }`}
          >
            {d === 'endo'
              ? 'Endodontics'
              : d === 'omfs'
              ? 'OMFS / Surgery'
              : d === 'prostho'
              ? 'Prosthodontics'
              : 'Orthodontics (ABO)'}
          </button>
        ))}
      </div>

      {/* Department KPI Strip */}
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-3.5">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Department Queue</p>
          <p className="text-2xl font-extrabold text-white">{queue.length}</p>
        </div>
        <div className="glass-card rounded-2xl p-3.5">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">{cfg.focusLabel}</p>
          <p className={`text-sm font-extrabold mt-1 ${cfg.accentClass}`}>{cfg.focusValue}</p>
        </div>
        <div className="glass-card rounded-2xl p-3.5">
          <p className="text-[10px] uppercase tracking-wider text-slate-400">Paired Care Team</p>
          <p className="text-sm font-bold text-slate-200 mt-1">
            {session?.careTeam?.pairedNurseName ?? 'Chairside Nurse Assigned'}
          </p>
        </div>
      </div>

      <div className="grid gap-3">
        {queue.length === 0 && (
          <div className="glass-card rounded-2xl p-6 text-center text-xs text-slate-400">
            No active patients in {effectiveDept.toUpperCase()} queue right now. Use{' '}
            <strong>+ Express Log</strong> or switch departments above.
          </div>
        )}
        {queue.map((e) => {
          const p = patients.find((x) => x.id === e.patientId);
          if (!p) return null;
          return (
            <div
              key={e.id}
              onClick={() => {
                setActive(p.id);
                setModalTarget({ id: p.id, name: p.fullName });
              }}
              className="glass-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 hover:border-sky-400/45 transition cursor-pointer"
            >
              <div>
                <IdentityStrip patient={p} />
                <p className="mt-2 text-xs font-semibold text-sky-300/90">
                  {e.departmentKey.toUpperCase()} · {e.status.replace('_', ' ')} · {e.chiefComplaint}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setActive(p.id);
                    setModalTarget({ id: p.id, name: p.fullName });
                  }}
                  className="px-3 py-1.5 rounded-xl glass-card border border-white/15 text-xs font-bold text-slate-200 hover:border-sky-400/45 cursor-pointer"
                >
                  Patient 360
                </button>
                <button
                  type="button"
                  onClick={(ev) => {
                    ev.stopPropagation();
                    setActive(p.id);
                    navigate('../chart');
                  }}
                  className="px-3 py-1.5 rounded-xl gemini-btn text-xs font-bold cursor-pointer"
                >
                  Open 3D Chart
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <ExpressLogSheet />
      <Patient360Modal
        open={Boolean(modalTarget)}
        patientId={modalTarget?.id ?? null}
        fallbackName={modalTarget?.name}
        onClose={() => setModalTarget(null)}
        onOpen3D={() => navigate('../chart')}
        onLogVisit={() => openLog()}
      />
    </div>
  );
}

export function DoctorBoardPage() {
  return (
    <div className="rounded-2xl bg-[#070b14] text-white p-2 sm:p-3 border border-white/10">
      <ScheduleView />
    </div>
  );
}

export function DoctorPatientsPage() {
  return (
    <div className="rounded-2xl bg-[#070b14] text-white p-2 sm:p-3 border border-white/10">
      <PatientsView />
    </div>
  );
}

export function DoctorChartPage() {
  return (
    <div className="h-[min(82dvh,760px)] rounded-3xl overflow-hidden border border-white/10 bg-[#070b14]">
      <Suspense
        fallback={
          <div className="h-full grid place-items-center text-white/70 text-sm">
            Loading 3D Dental Chart &amp; Ortho Studio…
          </div>
        }
      >
        <ChartView />
      </Suspense>
    </div>
  );
}

export function DoctorReferralsPage() {
  const referrals = useHospitalStore((s) => s.referrals);
  const transfers = useHospitalStore((s) => s.transfers);
  const acceptReferral = useHospitalStore((s) => s.acceptReferral);
  const acceptTransfer = useHospitalStore((s) => s.acceptTransfer);
  const patients = useHospitalStore((s) => s.patients);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Referrals &amp; Transfers</h1>
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Department Referrals</h2>
        {referrals.map((r) => {
          const p = patients.find((x) => x.id === r.patientId);
          return (
            <div key={r.id} className="glass-card rounded-2xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <p className="font-bold text-sm text-white">{p?.fullName}</p>
                <p className="text-xs text-slate-400">
                  → {r.toDepartmentKey} · {r.status} · {r.reason}
                </p>
              </div>
              {r.status === 'requested' && (
                <button type="button" className="hm-btn text-xs" onClick={() => acceptReferral(r.id)}>
                  Accept
                </button>
              )}
            </div>
          );
        })}
      </section>
      <section className="space-y-2.5">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Facility Transfers</h2>
        {transfers.map((t) => {
          const p = patients.find((x) => x.id === t.patientId);
          return (
            <div key={t.id} className="glass-card rounded-2xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <p className="font-bold text-sm text-white">{p?.fullName}</p>
                <p className="text-xs text-slate-400">
                  {t.fromFacilityId} → {t.toFacilityId} · {t.status}
                </p>
                <p className="text-sm text-slate-300 mt-1">{t.clinicalSummary}</p>
              </div>
              {t.status !== 'accepted' && (
                <button type="button" className="hm-btn text-xs" onClick={() => acceptTransfer(t.id)}>
                  Accept transfer
                </button>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
