import React, { useRef, useState } from 'react';
import {
  Activity,
  Camera,
  CheckCircle2,
  ClipboardPlus,
  Pill,
  Wrench,
} from 'lucide-react';
import { BottomSheet } from '../layout/BottomSheet';
import { useDentalStore } from '../../store/useDentalStore';
import { RBA_CLINICAL_PROCEDURES, RBA_OFFICERS } from '../../data/seedData';
import { TEETH_METADATA } from '../../data/teethMetadata';
import type { ToothStatus } from '../../types/dental';

interface QuickClinicalLogSheetProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_RX = [
  {
    medication: 'Amoxicillin 500mg',
    dosage: '1 Capsule',
    frequency: 'TID',
    duration: '5 Days',
    instructions: 'Avoid if Penicillin-allergic.',
  },
  {
    medication: 'Azithromycin 500mg (Penicillin-Safe)',
    dosage: '1 Tablet',
    frequency: 'OD',
    duration: '3 Days',
    instructions: 'Safe alternative for Penicillin allergy.',
  },
  {
    medication: 'Ibuprofen 400mg',
    dosage: '1 Tablet',
    frequency: 'TID (After meals)',
    duration: '3 Days',
    instructions: 'Take after meals for pain/swelling.',
  },
  {
    medication: 'Chlorhexidine 0.12% Mouthwash',
    dosage: '15 ml',
    frequency: 'BID',
    duration: '7 Days',
    instructions: 'Rinse 30s; do not swallow.',
  },
];

const fieldClass =
  'w-full px-3 py-2.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)] outline-none focus:border-[var(--os-ink)] placeholder:text-[var(--os-ink-soft)]';

function StepCard({
  n,
  title,
  accent,
  icon,
  children,
}: {
  n: number;
  title: string;
  accent: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="p-3 rounded-2xl bg-[var(--os-panel)] border border-[var(--os-line)] shadow-[var(--os-shadow)] space-y-2.5">
      <div className="flex items-center gap-2">
        <span
          className="w-6 h-6 rounded-lg flex items-center justify-center text-[11px] font-extrabold text-white shrink-0"
          style={{ background: accent }}
        >
          {n}
        </span>
        <span className="text-[11px] font-extrabold uppercase tracking-wide text-[var(--os-ink)] flex items-center gap-1.5">
          <span style={{ color: accent }}>{icon}</span>
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

export const QuickClinicalLogSheet: React.FC<QuickClinicalLogSheetProps> = ({
  open,
  onClose,
}) => {
  const patients = useDentalStore((s) => s.patients);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const activeSpecialist = useDentalStore((s) => s.activeSpecialist);
  const addToothLog = useDentalStore((s) => s.addToothLog);
  const addSoapNote = useDentalStore((s) => s.addSoapNote);
  const addPrescription = useDentalStore((s) => s.addPrescription);
  const addToothPhoto = useDentalStore((s) => s.addToothPhoto);
  const addClinicalPhoto = useDentalStore((s) => s.addClinicalPhoto);

  const patient = patients.find((p) => p.id === activePatientId) ?? patients[0];

  const [toothFdi, setToothFdi] = useState<string>('36');
  const [painScale, setPainScale] = useState(3);
  const [symptom, setSymptom] = useState('');
  const [finding, setFinding] = useState('');
  const [treatment, setTreatment] = useState('');
  const [statusAfter, setStatusAfter] = useState<ToothStatus | ''>('');
  const [selectedRx, setSelectedRx] = useState<string[]>([]);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoPhase, setPhotoPhase] = useState<'Before' | 'After'>('Before');
  const [savedMsg, setSavedMsg] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const toggleRx = (med: string) => {
    setSelectedRx((prev) =>
      prev.includes(med) ? prev.filter((m) => m !== med) : [...prev, med]
    );
  };

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    const clinician = activeSpecialist || RBA_OFFICERS[0].split(' (')[0];
    const fdiNum = toothFdi ? Number(toothFdi) : null;

    if (fdiNum) {
      if (symptom.trim()) {
        addToothLog(patient.id, fdiNum, {
          kind: 'symptom',
          title: symptom.trim(),
          details: `VAS Pain ${painScale}/10`,
          severity: painScale,
          clinician,
        });
      }
      if (finding.trim()) {
        addToothLog(patient.id, fdiNum, {
          kind: 'diagnosis',
          title: finding.trim(),
          details: 'Logged via Clinical Quick-Log',
          clinician,
          statusAfter: statusAfter || undefined,
        });
      }
      if (treatment.trim()) {
        addToothLog(patient.id, fdiNum, {
          kind: 'treatment',
          title: treatment.trim(),
          details: 'Operative treatment logged',
          clinician,
          statusAfter: statusAfter || undefined,
        });
      }
      if (photoPreview) {
        addToothPhoto(patient.id, fdiNum, {
          phase: photoPhase,
          imageDataUrl: photoPreview,
          caption: `Tooth #${fdiNum} (${photoPhase})`,
          clinician,
        });
      }
    } else {
      if (symptom.trim() || finding.trim() || treatment.trim()) {
        addSoapNote(patient.id, {
          clinician,
          subjective: symptom.trim() || `Pain ${painScale}/10`,
          objective: finding.trim() || 'Clinical exam',
          assessment: finding.trim() || 'General dental evaluation',
          plan: treatment.trim() || 'Follow-up care',
        });
      }
      if (photoPreview) {
        addClinicalPhoto(patient.id, {
          slot: 'Inside: Front Occlusion',
          department: 'General',
          imageDataUrl: photoPreview,
          notes: finding.trim() || 'Quick clinical capture',
          clinician,
        });
      }
    }

    selectedRx.forEach((medName) => {
      const tpl = QUICK_RX.find((r) => r.medication === medName);
      if (tpl) {
        addPrescription(patient.id, { ...tpl, prescriber: clinician });
      }
    });

    setSavedMsg(true);
    setTimeout(() => {
      setSavedMsg(false);
      setSymptom('');
      setFinding('');
      setTreatment('');
      setStatusAfter('');
      setSelectedRx([]);
      setPhotoPreview(null);
      onClose();
    }, 700);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      wide
      title="Quick Clinical Log"
      subtitle={`${patient.rank ? `${patient.rank} ` : ''}${patient.name} · CID ${patient.cid}`}
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoPick}
        className="hidden"
      />

      <form onSubmit={handleSaveAll} className="space-y-3 pb-1">
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wide text-[var(--os-ink-soft)] mb-1">
              Tooth (FDI) or General
            </label>
            <select
              value={toothFdi}
              onChange={(e) => setToothFdi(e.target.value)}
              className={fieldClass}
            >
              <option value="">General / Whole Mouth</option>
              {TEETH_METADATA.map((t) => (
                <option key={t.fdi} value={t.fdi}>
                  #{t.fdi} — {t.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wide text-[var(--os-ink-soft)] mb-1">
              Update 3D Tooth Status
            </label>
            <select
              value={statusAfter}
              onChange={(e) => setStatusAfter(e.target.value as ToothStatus | '')}
              className={fieldClass}
            >
              <option value="">Keep Current Status</option>
              <option value="caries">Caries</option>
              <option value="filling">Restoration / Filling</option>
              <option value="rct">Root Canal (RCT)</option>
              <option value="crown">Crown</option>
              <option value="implant">Implant</option>
              <option value="fracture">Fracture</option>
              <option value="missing">Extracted / Missing</option>
              <option value="healthy">Healthy</option>
            </select>
          </div>
        </div>

        <StepCard
          n={1}
          title={`Symptoms & Pain (${painScale}/10)`}
          accent="var(--os-bad)"
          icon={<Activity className="w-3.5 h-3.5" />}
        >
          <input
            type="range"
            min={0}
            max={10}
            value={painScale}
            onChange={(e) => setPainScale(Number(e.target.value))}
            className="w-full accent-[var(--os-coral)]"
          />
          <input
            type="text"
            value={symptom}
            onChange={(e) => setSymptom(e.target.value)}
            placeholder="e.g. Cold sensitivity, throbbing pain, swelling…"
            className={fieldClass}
          />
        </StepCard>

        <StepCard
          n={2}
          title="Finding / Diagnosis"
          accent="var(--os-warn)"
          icon={<ClipboardPlus className="w-3.5 h-3.5" />}
        >
          <input
            type="text"
            value={finding}
            onChange={(e) => setFinding(e.target.value)}
            placeholder="e.g. Deep dentinal caries (K02.1), Periapical abscess…"
            className={fieldClass}
          />
        </StepCard>

        <StepCard
          n={3}
          title="Treatment Done (Tx)"
          accent="var(--os-good)"
          icon={<Wrench className="w-3.5 h-3.5" />}
        >
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {RBA_CLINICAL_PROCEDURES.slice(0, 5).map((pr) => {
              const active = treatment === pr;
              return (
                <button
                  key={pr}
                  type="button"
                  onClick={() => setTreatment(pr)}
                  className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold shrink-0 border transition cursor-pointer ${
                    active
                      ? 'bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] border-transparent'
                      : 'bg-[var(--os-card-2)] text-[var(--os-ink)] border-[var(--os-line)] hover:border-[var(--os-line-2)]'
                  }`}
                >
                  + {pr}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={treatment}
            onChange={(e) => setTreatment(e.target.value)}
            placeholder="Procedure performed, material, anesthesia…"
            className={fieldClass}
          />
        </StepCard>

        <StepCard
          n={4}
          title="Prescribe Medicine (Rx)"
          accent="var(--os-coral)"
          icon={<Pill className="w-3.5 h-3.5" />}
        >
          <div className="flex flex-wrap gap-1.5">
            {QUICK_RX.map((r) => {
              const active = selectedRx.includes(r.medication);
              return (
                <button
                  key={r.medication}
                  type="button"
                  onClick={() => toggleRx(r.medication)}
                  className={`px-2.5 py-1.5 rounded-full text-[10px] font-bold border transition cursor-pointer ${
                    active
                      ? 'bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] border-transparent'
                      : 'bg-[var(--os-card-2)] text-[var(--os-ink-2)] border-[var(--os-line)] hover:border-[var(--os-line-2)]'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {r.medication}
                </button>
              );
            })}
          </div>
        </StepCard>

        <StepCard
          n={5}
          title="Clinical Photo"
          accent="var(--os-coral)"
          icon={<Camera className="w-3.5 h-3.5" />}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-1">
              {(['Before', 'After'] as const).map((ph) => (
                <button
                  key={ph}
                  type="button"
                  onClick={() => setPhotoPhase(ph)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer border transition ${
                    photoPhase === ph
                      ? 'bg-[var(--os-coral)] text-white border-transparent'
                      : 'bg-[var(--os-card-2)] text-[var(--os-ink-soft)] border-[var(--os-line)]'
                  }`}
                >
                  {ph}
                </button>
              ))}
            </div>

            {photoPreview ? (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="cursor-pointer"
                title="Replace photo"
              >
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-12 h-12 rounded-xl object-cover border border-[var(--os-line)]"
                />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-3 py-2 rounded-full bg-[var(--os-coral-soft)] border border-[var(--os-coral)]/35 text-[var(--os-coral)] text-[11px] font-bold cursor-pointer"
              >
                Take / Upload
              </button>
            )}
          </div>
        </StepCard>

        <button
          type="submit"
          className="w-full py-3.5 rounded-full bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.99] transition cursor-pointer hover:brightness-110"
        >
          <CheckCircle2 className="w-4 h-4" />
          {savedMsg ? 'Saved to Patient File!' : 'Save All to Patient File'}
        </button>
      </form>
    </BottomSheet>
  );
};
