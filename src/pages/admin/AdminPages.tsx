import { SuperAdminView } from '../../components/admin/SuperAdminView';
import { DEMO_AUDIT } from '../../data/demoHospital';
import { useHospitalStore } from '../../store/useHospitalStore';

export function AdminDashboard() {
  const patients = useHospitalStore((s) => s.patients.length);
  const transfers = useHospitalStore((s) => s.transfers.length);
  const encounters = useHospitalStore((s) => s.encounters.length);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Super Admin Command</h1>
        <p className="text-sm text-slate-400">Organization · Facilities · Departments · Audit</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs uppercase text-slate-400">Patients</p>
          <p className="text-3xl font-extrabold text-sky-300">{patients}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs uppercase text-slate-400">Encounters</p>
          <p className="text-3xl font-extrabold text-emerald-300">{encounters}</p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-xs uppercase text-slate-400">Transfers</p>
          <p className="text-3xl font-extrabold text-amber-300">{transfers}</p>
        </div>
      </div>
      <div className="rounded-2xl bg-[#070b14] text-white p-2 sm:p-3 border border-white/10">
        <SuperAdminView />
      </div>
    </div>
  );
}

export function AdminOrgsPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Organizations</h1>
      <div className="glass-card rounded-2xl p-4">
        <p className="font-bold text-white">Bhutan Health Demo Org</p>
        <p className="text-sm text-slate-400">org-bhutan-demo · multi-facility</p>
      </div>
    </div>
  );
}

export function AdminFacilitiesPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Facilities</h1>
      {[
        ['fac-thimphu', 'RBA Hospital Thimphu'],
        ['fac-regional', 'RBA Regional Dental Unit'],
      ].map(([id, name]) => (
        <div key={id} className="glass-card rounded-2xl p-4">
          <p className="font-bold text-white">{name}</p>
          <p className="text-xs text-slate-400">{id}</p>
        </div>
      ))}
    </div>
  );
}

export function AdminDeptsPage() {
  const depts = [
    'dental',
    'general_medicine',
    'emergency',
    'pharmacy',
    'laboratory',
    'radiology',
    'nursing',
  ];
  return (
    <div className="space-y-3">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Departments</h1>
      <div className="grid sm:grid-cols-2 gap-3">
        {depts.map((d) => (
          <div key={d} className="glass-card rounded-2xl p-4 font-semibold capitalize flex justify-between items-center">
            <span className="text-white">{d.replace('_', ' ')}</span>
            <span className={`text-[11px] px-2 py-0.5 rounded-full ${d === 'dental' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-slate-400'}`}>
              {d === 'dental' ? 'pilot live' : 'module slot'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Users &amp; RBAC</h1>
      <div className="glass-card rounded-2xl p-4 text-sm text-slate-300">
        Roles: super_admin, facility_admin, doctor, nurse, pharmacy, lab, radiology, receptionist,
        patient. Memberships bind user → org/facility/dept/care team.
      </div>
    </div>
  );
}

export function AdminAuditPage() {
  return (
    <div className="space-y-3">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Audit Ledger</h1>
      {DEMO_AUDIT.map((a) => (
        <div key={a.id} className="glass-card rounded-2xl p-4 text-sm">
          <p className="font-bold text-white">
            {a.action} · {a.entityType}
          </p>
          <p className="text-xs text-slate-400">
            {a.actorName} · {new Date(a.at).toLocaleString()}
          </p>
        </div>
      ))}
    </div>
  );
}

export function AdminTransfersPage() {
  const transfers = useHospitalStore((s) => s.transfers);
  const patients = useHospitalStore((s) => s.patients);
  return (
    <div className="space-y-3">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Facility Transfers</h1>
      {transfers.map((t) => {
        const p = patients.find((x) => x.id === t.patientId);
        return (
          <div key={t.id} className="glass-card rounded-2xl p-4">
            <p className="font-bold text-white">{p?.fullName}</p>
            <p className="text-xs text-slate-400">
              {t.fromFacilityId} → {t.toFacilityId} · {t.status} · {t.clinicalSummary}
            </p>
          </div>
        );
      })}
    </div>
  );
}
