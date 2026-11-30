import { useParams } from 'react-router-dom';
import { DEMO_DEPARTMENTS } from '../../data/demoHospital';

export function DeptStubPage() {
  const { key } = useParams();
  const dept = DEMO_DEPARTMENTS.find((d) => d.key === key);
  return (
    <div className="space-y-3 max-w-lg">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text capitalize">
        {dept?.name ?? key ?? 'Department'}
      </h1>
      <p className="text-sm text-slate-400">
        {dept?.enabled
          ? 'Pilot / live module.'
          : 'Future hospital department stub — disabled until rollout. Pluggable module slot reserved.'}
      </p>
      <div className="glass-card rounded-2xl p-4 text-sm text-slate-200">
        Module key: <code className="text-sky-300">{dept?.module ?? 'unknown'}</code>
      </div>
    </div>
  );
}
