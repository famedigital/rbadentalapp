import { lazy, Suspense } from 'react';
import { IdentityStrip } from '../../components/hm/IdentityStrip';
import { ExpressLogSheet } from '../../components/clinical/ExpressLogSheet';
import { useHospitalStore } from '../../store/useHospitalStore';
import { ScheduleView } from '../../components/schedule/ScheduleView';
import { PatientsView } from '../../components/patients/PatientsView';

const ChartView = lazy(() =>
  import('../../components/dental3d/ChartView').then((m) => ({
    default: m.ChartView,
  }))
);

export function DoctorDashboard() {
  const encounters = useHospitalStore((s) => s.encounters);
  const patients = useHospitalStore((s) => s.patients);
  const setActive = useHospitalStore((s) => s.setActivePatient);
  const openLog = useHospitalStore((s) => s.openExpressLog);
  const queue = encounters.filter((e) => e.status !== 'completed' && e.status !== 'cancelled');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Doctor Command</h1>
          <p className="text-sm text-slate-400">Photo-first queue · Express log · Done &amp; next</p>
        </div>
        <button type="button" className="hm-btn" onClick={openLog}>
          + Express Log
        </button>
      </div>
      <div className="grid gap-3">
        {queue.map((e) => {
          const p = patients.find((x) => x.id === e.patientId);
          if (!p) return null;
          return (
            <button
              key={e.id}
              type="button"
              className="glass-card rounded-2xl p-4 text-left hover:border-sky-400/45 transition cursor-pointer"
              onClick={() => setActive(p.id)}
            >
              <IdentityStrip patient={p} />
              <p className="mt-2.5 text-xs font-semibold text-sky-300/90">
                {e.departmentKey.toUpperCase()} · {e.status.replace('_', ' ')} · {e.chiefComplaint}
              </p>
            </button>
          );
        })}
      </div>
      <ExpressLogSheet />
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
