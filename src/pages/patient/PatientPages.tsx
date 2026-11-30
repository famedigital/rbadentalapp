import { PatientPortalView } from '../../components/portal/PatientPortalView';
import { useHospitalStore } from '../../store/useHospitalStore';
import { Patient360Page } from '../shared/Patient360Page';

export function PatientDashboard() {
  return (
    <div className="rounded-2xl bg-[#070b14] text-white p-2 sm:p-3 border border-white/10">
      <PatientPortalView />
    </div>
  );
}

export function PatientHistoryPage() {
  return (
    <div>
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text mb-4">My Clinical History</h1>
      <Patient360Page patientId="pat-1" />
    </div>
  );
}

export function PatientLifestylePage() {
  const patient = useHospitalStore((s) => s.patients[0]);
  const updateLifestyle = useHospitalStore((s) => s.updateLifestyle);
  if (!patient) return null;
  return (
    <div className="max-w-lg space-y-3 glass-card rounded-3xl p-5">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Lifestyle</h1>
      <p className="text-sm text-slate-400">Self-report — clinician verifies.</p>
      {(Object.keys(patient.lifestyle) as Array<keyof typeof patient.lifestyle>).map((key) => (
        <label key={key} className="block text-sm">
          <span className="font-semibold capitalize text-slate-300">{key.replace(/([A-Z])/g, ' $1')}</span>
          <input
            className="hm-input mt-1"
            value={patient.lifestyle[key] ?? ''}
            onChange={(e) => updateLifestyle(patient.id, { [key]: e.target.value })}
          />
        </label>
      ))}
    </div>
  );
}
