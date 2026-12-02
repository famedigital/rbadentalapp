import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Box,
  CheckCircle2,
  FlaskConical,
  Pill,
  Sparkles,
  Stethoscope,
  UserCheck,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { getTodayISO } from '../../data/seedData';
import { createEmptyRxDraft, type RxDraftItem } from '../../lib/medicationRegimen';
import { MultiRxComposer } from '../clinical/MultiRxComposer';

const COMPLAINT_CHIPS = [
  'Toothache / Pulpitis',
  'Swelling / Abscess',
  'Dental Caries',
  'Impacted Wisdom',
  'Routine Check-up',
];

const SMART_BUNDLES = [
  {
    id: 'abscess',
    label: 'Acute Abscess Bundle',
    subtitle: 'CBC + Glucose · Antibiotic (allergy-safe) + Analgesic',
    tests: ['Complete Blood Count (CBC)', 'Fasting Blood Glucose'],
    meds: ['Amoxicillin 500mg', 'Ibuprofen 400mg'],
  },
  {
    id: 'surgery',
    label: 'Pre-Extraction / OMFS',
    subtitle: 'PT/INR + RFT · Ibuprofen + CHX Rinse',
    tests: ['Coagulation Profile (PT/INR)', 'Renal Function (RFT)'],
    meds: ['Ibuprofen 400mg', 'Chlorhexidine 0.12% Rinse'],
  },
  {
    id: 'routine',
    label: 'Conservative / Scaling',
    subtitle: 'No Lab · CHX 0.12% Rinse',
    tests: [],
    meds: ['Chlorhexidine 0.12% Rinse'],
  },
];

export const OpdFastFlow: React.FC<{ onOpenFile: (id: string) => void }> = ({ onOpenFile }) => {
  const currentRole = useDentalStore((s) => s.currentRole);
  const patients = useDentalStore((s) => s.patients);
  const appointments = useDentalStore((s) => s.appointments);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const activeSpecialist = useDentalStore((s) => s.activeSpecialist);
  const selectedDepartment = useDentalStore((s) => s.selectedDepartment);

  const setActivePatient = useDentalStore((s) => s.setActivePatient);
  const openPatientIn3D = useDentalStore((s) => s.openPatientIn3D);
  const updateAppointmentStatus = useDentalStore((s) => s.updateAppointmentStatus);
  const addSoapNote = useDentalStore((s) => s.addSoapNote);
  const addPrescription = useDentalStore((s) => s.addPrescription);
  const orderLabTests = useDentalStore((s) => s.orderLabTests);

  const today = getTodayISO();
  const queueApts = appointments
    .filter((a) => a.date === today && a.status !== 'cancelled' && a.status !== 'completed')
    .sort((a, b) => a.time.localeCompare(b.time));

  const activePatient = patients.find((p) => p.id === activePatientId) ?? patients[0];
  const activeApt = queueApts.find((a) => a.patientId === activePatient.id) ?? null;
  const isNurse = currentRole === 'nurse';

  // Nurse triage state
  const [bp, setBp] = useState('120/80');
  const [pulse, setPulse] = useState('74');
  const [temp, setTemp] = useState('36.8');
  const [pain, setPain] = useState('3');
  const [triageNote, setTriageNote] = useState('');

  // Doctor 1-screen visit state
  const [complaint, setComplaint] = useState('Toothache / Pulpitis');
  const [clinicalNote, setClinicalNote] = useState('');
  const [selectedTests, setSelectedTests] = useState<string[]>([]);
  const [showCustomRx, setShowCustomRx] = useState(false);
  const [rxItems, setRxItems] = useState<RxDraftItem[]>(() => [createEmptyRxDraft()]);
  const [toast, setToast] = useState<string | null>(null);

  const hasPenicillinAllergy = activePatient.allergies.some((a) =>
    a.toLowerCase().includes('penicillin')
  );

  const advanceToNextPatient = () => {
    const next = queueApts.find((a) => a.patientId !== activePatient.id);
    if (next) setActivePatient(next.patientId);
  };

  const applySmartBundle = (bundle: (typeof SMART_BUNDLES)[number]) => {
    setSelectedTests(bundle.tests);
    const drafts = bundle.meds.map((m) => {
      const safeMed =
        m.includes('Amoxicillin') && hasPenicillinAllergy
          ? 'Azithromycin 500mg (Penicillin-Safe)'
          : m;
      return createEmptyRxDraft({
        medication: safeMed,
        dosage: safeMed.includes('Rinse') ? '15 ml' : '1 Tablet',
        frequency: safeMed.includes('Azithromycin') ? 'OD' : 'TID (After meals)',
        duration: safeMed.includes('Azithromycin') ? '3 Days' : '5 Days',
        instructions:
          hasPenicillinAllergy && m.includes('Amoxicillin')
            ? 'Auto-switched from Amoxicillin due to Penicillin allergy.'
            : 'Complete full course.',
      });
    });
    setRxItems(drafts);
    setShowCustomRx(true);
    setToast(`Applied "${bundle.label}"${hasPenicillinAllergy ? ' (Allergy-Safe Auto-Switch)' : ''}`);
    setTimeout(() => setToast(null), 2600);
  };

  const handleNurseReady = (e: React.FormEvent) => {
    e.preventDefault();
    addSoapNote(activePatient.id, {
      clinician: 'Triage Nurse',
      subjective: triageNote.trim() || 'Pre-visit vitals & allergy verification',
      objective: `BP ${bp} · Pulse ${pulse} bpm · Temp ${temp}°C · Pain ${pain}/10`,
      assessment: 'Triage completed — Ready for Doctor',
      plan: 'Seat in chair',
    });
    if (activeApt) {
      updateAppointmentStatus(activeApt.id, 'in-chair');
    }
    setTriageNote('');
    setToast(`${activePatient.name} marked Ready for Doctor.`);
    setTimeout(() => setToast(null), 2600);
    advanceToNextPatient();
  };

  const handleDoctorComplete = (e: React.FormEvent) => {
    e.preventDefault();
    const validMeds = showCustomRx ? rxItems.filter((r) => r.medication.trim()) : [];

    addSoapNote(activePatient.id, {
      clinician: activeSpecialist,
      subjective: complaint,
      objective: clinicalNote.trim() || `${selectedDepartment} OPD exam completed`,
      assessment: complaint,
      plan: [
        selectedTests.length ? `Labs: ${selectedTests.join(', ')}` : '',
        validMeds.length ? `Rx: ${validMeds.map((m) => m.medication).join(', ')}` : '',
      ]
        .filter(Boolean)
        .join(' · ') || 'Conservative management',
    });

    if (selectedTests.length > 0) {
      orderLabTests({
        patientId: activePatient.id,
        orderedBy: activeSpecialist,
        department: selectedDepartment,
        tests: selectedTests,
        sampleType: 'Whole Blood (EDTA)',
        priority: complaint.includes('Swelling') ? 'Urgent' : 'Routine',
      });
    }

    for (const item of validMeds) {
      addPrescription(activePatient.id, {
        medication: item.medication.trim(),
        dosage: item.dosage.trim(),
        frequency: item.frequency.trim(),
        duration: item.duration.trim(),
        instructions: item.buyExternal
          ? `[BUY OUTSIDE] ${item.instructions.trim()}`
          : item.instructions.trim(),
        prescriber: activeSpecialist,
      });
    }

    if (activeApt) {
      updateAppointmentStatus(activeApt.id, 'completed');
    }

    setClinicalNote('');
    setSelectedTests([]);
    setShowCustomRx(false);
    setRxItems([createEmptyRxDraft()]);
    setToast(`Completed ${activePatient.name} — sent to Lab/Pharmacy & advanced queue.`);
    setTimeout(() => setToast(null), 2800);
    advanceToNextPatient();
  };

  return (
    <div className="space-y-2.5 os-page-enter">
      {toast && (
        <div className="px-3 py-2 rounded-xl bg-[#dcfce7] border border-[#22c55e]/40 text-xs font-bold text-[#166534] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* LEFT: CLEAN OPD QUEUE (Click patient -> instant load) */}
        <section className="lg:col-span-4 p-3 rounded-2xl glass-card space-y-2 h-fit">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold text-[var(--os-ink)]">
              {isNurse ? 'Arrivals & Triage Queue' : 'Chair Queue'} ({queueApts.length})
            </p>
            <span className="text-[10px] text-[var(--os-ink-soft)]">1-tap select</span>
          </div>

          <div className="space-y-1.5 max-h-[60vh] overflow-y-auto">
            {queueApts.length === 0 ? (
              <p className="text-xs text-[var(--os-ink-soft)] py-4 text-center">
                Queue clear! Select any patient below.
              </p>
            ) : (
              queueApts.map((apt) => {
                const pat = patients.find((p) => p.id === apt.patientId);
                if (!pat) return null;
                const isSelected = pat.id === activePatient.id;
                return (
                  <button
                    key={apt.id}
                    type="button"
                    onClick={() => setActivePatient(pat.id)}
                    className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--os-ink)] text-[var(--os-btn-ink)] border-transparent shadow-sm'
                        : 'bg-[var(--os-card-2)] border-[var(--os-line)] hover:border-[var(--os-line-2)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">
                        {apt.time} · {pat.rank ? `${pat.rank} ` : ''}{pat.name}
                      </p>
                      <p
                        className={`text-[10px] truncate ${
                          isSelected ? 'opacity-80' : 'text-[var(--os-ink-soft)]'
                        }`}
                      >
                        {apt.procedure} · {apt.status}
                      </p>
                    </div>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase shrink-0 ${
                        apt.status === 'in-chair'
                          ? 'bg-[#dcfce7] text-[#166534]'
                          : 'bg-[#fef3c7] text-[#92400e]'
                      }`}
                    >
                      {apt.status === 'in-chair' ? 'Ready' : apt.status}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT: 1-SCREEN SMART TRIAGE (NURSE) OR SMART VISIT (DOCTOR) */}
        <section className="lg:col-span-8 p-4 rounded-2xl glass-card space-y-3">
          {/* Patient Identity & Allergy Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[var(--os-line)]">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-extrabold text-[var(--os-ink)]">
                  {activePatient.rank ? `${activePatient.rank} ` : ''}{activePatient.name}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-[var(--os-card-2)] text-[10px] font-mono font-bold">
                  CID {activePatient.cid}
                </span>
                {activePatient.allergies.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#fee2e2] text-[#991b1b] text-[10px] font-extrabold inline-flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    Allergy: {activePatient.allergies.join(', ')}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[var(--os-ink-soft)]">
                {activePatient.age}y · {activePatient.bloodGroup} · {activePatient.phone}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenFile(activePatient.id)}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-[11px] font-bold cursor-pointer"
              >
                Full File
              </button>
              <button
                type="button"
                onClick={() => openPatientIn3D(activePatient.id)}
                className="px-2.5 py-1.5 rounded-xl bg-[#1b1a18] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Box className="w-3.5 h-3.5" />
                3D Chart
              </button>
            </div>
          </div>

          {isNurse ? (
            /* NURSE: 2-STEP TRIAGE WHITEBOARD */
            <form onSubmit={handleNurseReady} className="space-y-3 text-xs">
              <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[var(--os-coral)]" />
                Step 1: Vitals &amp; Allergy Check
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <label className="space-y-1">
                  <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">BP (mmHg)</span>
                  <input
                    type="text"
                    value={bp}
                    onChange={(e) => setBp(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] font-mono font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Pulse (bpm)</span>
                  <input
                    type="number"
                    value={pulse}
                    onChange={(e) => setPulse(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] font-mono font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Temp (°C)</span>
                  <input
                    type="text"
                    value={temp}
                    onChange={(e) => setTemp(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] font-mono font-bold"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-[10px] font-bold text-[var(--os-ink-soft)]">Pain (0–10)</span>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={pain}
                    onChange={(e) => setPain(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] font-mono font-bold"
                  />
                </label>
              </div>
              <input
                type="text"
                value={triageNote}
                onChange={(e) => setTriageNote(e.target.value)}
                placeholder="Quick triage note for Doctor (optional)..."
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#166534] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                Step 2: Mark Ready for Doctor &amp; Next Patient
              </button>
            </form>
          ) : (
            /* DOCTOR: 3-STEP 1-SCREEN SMART VISIT */
            <form onSubmit={handleDoctorComplete} className="space-y-3 text-xs">
              {/* Step 1: 1-Tap Complaint */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                  <Stethoscope className="w-3.5 h-3.5 text-[var(--os-coral)]" />
                  1. Chief Complaint &amp; Clinical Note
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {COMPLAINT_CHIPS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setComplaint(c)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                        complaint === c
                          ? 'bg-[var(--os-ink)] text-[var(--os-btn-ink)] border-transparent'
                          : 'bg-[var(--os-card-2)] text-[var(--os-ink)] border-[var(--os-line)]'
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={clinicalNote}
                  onChange={(e) => setClinicalNote(e.target.value)}
                  placeholder="Optional exam findings / tooth #..."
                  className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                />
              </div>

              {/* Step 2: 1-Tap Smart Order Bundles */}
              <div className="space-y-1.5">
                <p className="text-[11px] font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#92400e]" />
                  2. 1-Tap Smart Bundles (Auto-checks Allergies)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {SMART_BUNDLES.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => applySmartBundle(b)}
                      className="p-2.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] hover:border-[var(--os-ink)] text-left cursor-pointer transition"
                    >
                      <p className="text-[11px] font-extrabold text-[var(--os-ink)]">{b.label}</p>
                      <p className="text-[10px] text-[var(--os-ink-soft)] mt-0.5">{b.subtitle}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Selected Lab & Rx Preview / Editor */}
              <div className="flex flex-wrap items-center gap-2">
                {selectedTests.length > 0 && (
                  <span className="px-2.5 py-1 rounded-full bg-[#e0f2fe] text-[#075985] text-[10px] font-bold inline-flex items-center gap-1">
                    <FlaskConical className="w-3 h-3" />
                    Labs: {selectedTests.join(', ')}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setShowCustomRx((v) => !v)}
                  className="px-2.5 py-1 rounded-full bg-[var(--os-card-2)] border border-[var(--os-line)] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Pill className="w-3 h-3 text-[#166534]" />
                  {showCustomRx ? 'Hide Medicines' : '+ Write / Edit Medicines'}
                </button>
              </div>

              {showCustomRx && <MultiRxComposer items={rxItems} onChange={setRxItems} />}

              {/* Step 3: Complete & Next */}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#166534] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                3. Complete Visit, Send Lab / Rx &amp; Next Patient
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
