import { IdentityStrip } from '../../components/hm/IdentityStrip';
import { PatientsView } from '../../components/patients/PatientsView';
import { useHospitalStore } from '../../store/useHospitalStore';
import { useSessionStore } from '../../store/useSessionStore';

export function NurseDashboard() {
  const session = useSessionStore((s) => s.session);
  const encounters = useHospitalStore((s) => s.encounters);
  const patients = useHospitalStore((s) => s.patients);
  const updateStatus = useHospitalStore((s) => s.updateEncounterStatus);
  const setActive = useHospitalStore((s) => s.setActivePatient);
  const dept = session?.departmentKey ?? 'endo';
  const queue = encounters.filter(
    (e) => e.departmentKey === dept && e.status !== 'completed' && e.status !== 'cancelled'
  );

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Nurse Board</h1>
        <p className="text-sm text-slate-400">
          Paired with {session?.careTeam?.leadDoctorName ?? 'lead doctor'} · Photo confirm &amp; chairside triage
        </p>
      </div>
      {queue.map((e) => {
        const p = patients.find((x) => x.id === e.patientId);
        if (!p) return null;
        return (
          <div key={e.id} className="glass-card rounded-2xl p-4 space-y-3">
            <IdentityStrip patient={p} large />
            <p className="text-sm text-slate-300">{e.chiefComplaint}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="hm-btn text-xs"
                onClick={() => {
                  setActive(p.id);
                  updateStatus(e.id, 'checked_in');
                }}
              >
                Confirm &amp; Check In
              </button>
              <button
                type="button"
                className="hm-btn-ghost text-xs"
                onClick={() => updateStatus(e.id, 'in_chair')}
              >
                In Chair
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function NurseIntakePage() {
  const patients = useHospitalStore((s) => s.patients);
  const activeId = useHospitalStore((s) => s.activePatientId) ?? patients[0]?.id;
  const patient = patients.find((p) => p.id === activeId) ?? patients[0];
  const updateLifestyle = useHospitalStore((s) => s.updateLifestyle);
  const setAvatar = useHospitalStore((s) => s.setAvatar);
  if (!patient) return null;

  return (
    <div className="space-y-4 max-w-xl glass-card rounded-3xl p-5">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Patient Intake</h1>
      <IdentityStrip patient={patient} large />
      <label className="hm-btn inline-block cursor-pointer text-xs">
        Capture / Update Photo
        <input
          type="file"
          accept="image/*"
          capture="user"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => setAvatar(patient.id, String(reader.result));
            reader.readAsDataURL(file);
          }}
        />
      </label>
      {(
        [
          ['tobaccoDoma', 'Tobacco / Doma'],
          ['oralHygiene', 'Oral Hygiene'],
          ['dietSugar', 'Diet / Sugar'],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className="block text-sm">
          <span className="font-semibold text-slate-300">{label}</span>
          <input
            className="hm-input mt-1"
            value={patient.lifestyle[key]}
            onChange={(e) => updateLifestyle(patient.id, { [key]: e.target.value })}
          />
        </label>
      ))}
    </div>
  );
}

export function NurseHandoffPage() {
  return (
    <div className="space-y-3 max-w-xl">
      <h1 className="text-2xl sm:text-3xl font-extrabold gemini-text">Shift Handoff</h1>
      <p className="text-sm text-slate-400">
        Transfer / referral checklist: open Rx, allergies confirmed, photo on file, chief
        complaint summarized.
      </p>
      <ul className="glass-card rounded-2xl p-4 space-y-2 text-sm text-slate-200">
        <li>✓ Identity photo confirmed</li>
        <li>✓ Allergies reviewed</li>
        <li>✓ Open prescriptions listed</li>
        <li>✓ Destination department notified</li>
      </ul>
    </div>
  );
}

export function NursePatientsPage() {
  return (
    <div className="rounded-2xl bg-[#070b14] text-white p-2 sm:p-3 border border-white/10">
      <PatientsView />
    </div>
  );
}
