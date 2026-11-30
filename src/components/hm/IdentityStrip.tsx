import type { Patient } from '../../types/hospital';

export function IdentityStrip({
  patient,
  large = false,
}: {
  patient: Patient;
  large?: boolean;
}) {
  return (
    <div className={`flex items-center gap-3 ${large ? 'gap-4' : ''}`}>
      <img
        src={patient.avatarUrl ?? undefined}
        alt=""
        className={`${large ? 'h-16 w-16' : 'h-11 w-11'} rounded-full object-cover border border-white/20 bg-slate-800`}
      />
      <div className="min-w-0">
        <p className={`font-bold text-white truncate ${large ? 'text-lg' : 'text-sm'}`}>
          {patient.rank ? `${patient.rank} ` : ''}
          {patient.fullName}
        </p>
        <p className="text-xs text-slate-400 truncate">
          CID {patient.cid}
          {patient.serviceNo !== 'PUBLIC' ? ` · ${patient.serviceNo}` : ''} · {patient.age}
          {patient.gender} · {patient.category}
        </p>
        <div className="mt-1 flex flex-wrap gap-1">
          {patient.allergies.map((a) => (
            <span
              key={a.label}
              className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-400/30"
            >
              {a.label}
            </span>
          ))}
          {patient.readinessClass !== 'N/A' && (
            <span className="text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30">
              {patient.readinessClass}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
