import { useHospitalStore } from '../../store/useHospitalStore';
import { IdentityStrip } from '../../components/hm/IdentityStrip';

export function Patient360Page({ patientId }: { patientId?: string }) {
  const patients = useHospitalStore((s) => s.patients);
  const activePatientId = useHospitalStore((s) => s.activePatientId);
  const timeline = useHospitalStore((s) => s.timeline);
  const riskFor = useHospitalStore((s) => s.riskFor);
  const setAvatar = useHospitalStore((s) => s.setAvatar);
  const id = patientId ?? activePatientId;
  const patient = patients.find((p) => p.id === id) ?? patients[0];
  if (!patient) return <p>No patient</p>;
  const events = timeline[patient.id] ?? [];
  const risk = riskFor(patient.id);

  return (
    <div className="space-y-4">
      <div className="glass-card rounded-2xl p-4">
        <IdentityStrip patient={patient} large />
        <label className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-sky-300 hover:underline cursor-pointer">
          Update photo
          <input
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') setAvatar(patient.id, reader.result);
              };
              reader.readAsDataURL(file);
            }}
          />
        </label>
        <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold">
          <span className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-200">
            {patient.visitCount} visits
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-200">
            Last {patient.lastVisitAt ? new Date(patient.lastVisitAt).toLocaleDateString() : '—'}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-400/30">
            Risk {risk.score}
          </span>
        </div>
        <p className="mt-3 text-sm text-slate-300 leading-relaxed">{risk.summary}</p>
        <p className="mt-1 text-[11px] text-slate-400">
          Decision support only — clinical judgment required.
        </p>
      </div>

      <div className="glass-card rounded-2xl p-4">
        <h3 className="font-bold text-white">Lifestyle</h3>
        <dl className="mt-2 grid sm:grid-cols-2 gap-2 text-sm">
          {Object.entries(patient.lifestyle).map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-white/10 py-1.5">
              <dt className="text-slate-400 capitalize">{k.replace(/([A-Z])/g, ' $1')}</dt>
              <dd className="font-semibold text-right text-slate-100">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="glass-card rounded-2xl p-4">
        <h3 className="font-bold text-white">Timeline</h3>
        <ul className="mt-3 space-y-3">
          {events.map((e) => (
            <li key={e.id} className="border-l-2 border-sky-400 pl-3">
              <p className="text-[11px] text-slate-400">
                {new Date(e.at).toLocaleString()} · {e.kind}
              </p>
              <p className="font-bold text-sm text-white">{e.title}</p>
              <p className="text-sm text-slate-300">{e.detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
