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
      title="Quick Clinical Log (Findings • Symptoms • Tx • Rx • Photo)"
      subtitle={`${patient.rank ? `${patient.rank} ` : ''}${patient.name} • CID ${patient.cid}`}
    >
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handlePhotoPick}
        className="hidden"
      />

      <form onSubmit={handleSaveAll} className="space-y-3">
        {/* Tooth Selector + 3D Status */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Tooth (FDI) or General
            </label>
            <select
              value={toothFdi}
              onChange={(e) => setToothFdi(e.target.value)}
              className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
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
            <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
              Update 3D Tooth Status
            </label>
            <select
              value={statusAfter}
              onChange={(e) => setStatusAfter(e.target.value as ToothStatus | '')}
              className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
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

        {/* 1. Symptoms & Pain Scale */}
        <div className="p-2.5 rounded-2xl glass-card space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-rose-300 flex items-center gap-1">
              <Activity className="w-3.5 h-3.5" /> 1. Symptoms & Pain ({painScale}/10)
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={10}
            value={painScale}
            onChange={(e) => setPainScale(Number(e.target.value))}
            className="w-full accent-rose-500"
          />
          <input
            type="text"
            value={symptom}
            onChange={(e) => setSymptom(e.target.value)}
            placeholder="e.g. Cold sensitivity, throbbing pain, swelling..."
            className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
          />
        </div>

        {/* 2. Clinical Finding / Diagnosis */}
        <div className="p-2.5 rounded-2xl glass-card space-y-1.5">
          <span className="text-[10px] font-bold uppercase text-amber-300 flex items-center gap-1">
            <ClipboardPlus className="w-3.5 h-3.5" /> 2. Finding / Diagnosis
          </span>
          <input
            type="text"
            value={finding}
            onChange={(e) => setFinding(e.target.value)}
            placeholder="e.g. Deep dentinal caries (K02.1), Periapical abscess..."
            className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
          />
        </div>

        {/* 3. Treatment Done (Tx) */}
        <div className="p-2.5 rounded-2xl glass-card space-y-1.5">
          <span className="text-[10px] font-bold uppercase text-emerald-300 flex items-center gap-1">
            <Wrench className="w-3.5 h-3.5" /> 3. Treatment Done (Tx)
          </span>
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {RBA_CLINICAL_PROCEDURES.slice(0, 5).map((pr) => (
              <button
                key={pr}
                type="button"
                onClick={() => setTreatment(pr)}
                className="px-2 py-1 rounded-lg bg-white/8 text-[10px] text-slate-200 shrink-0 border border-white/10"
              >
                + {pr}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={treatment}
            onChange={(e) => setTreatment(e.target.value)}
            placeholder="Procedure performed, material, anesthesia..."
            className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
          />
        </div>

        {/* 4. Prescribe Medicine (Rx) */}
        <div className="p-2.5 rounded-2xl glass-card space-y-1.5">
          <span className="text-[10px] font-bold uppercase text-sky-300 flex items-center gap-1">
            <Pill className="w-3.5 h-3.5" /> 4. Prescribe Medicine (Rx)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_RX.map((r) => {
              const active = selectedRx.includes(r.medication);
              return (
                <button
                  key={r.medication}
                  type="button"
                  onClick={() => toggleRx(r.medication)}
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border transition ${
                    active
                      ? 'gemini-btn border-transparent'
                      : 'bg-white/5 text-slate-300 border-white/10'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {r.medication}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Click Photo (Before / After) */}
        <div className="p-2.5 rounded-2xl glass-card flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-sky-300 shrink-0" />
            <div>
              <p className="text-[11px] font-bold text-slate-200">5. Click Clinical Photo</p>
              <div className="flex gap-1 mt-0.5">
                {(['Before', 'After'] as const).map((ph) => (
                  <button
                    key={ph}
                    type="button"
                    onClick={() => setPhotoPhase(ph)}
                    className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      photoPhase === ph
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-white/10 text-slate-400'
                    }`}
                  >
                    {ph}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {photoPreview ? (
            <img
              src={photoPreview}
              alt="Preview"
              className="w-12 h-12 rounded-xl object-cover border border-emerald-400"
            />
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-3 py-1.5 rounded-xl bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[11px] font-bold"
            >
              Take / Upload
            </button>
          )}
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl gemini-btn font-bold text-xs flex items-center justify-center gap-1.5 active:scale-98"
        >
          <CheckCircle2 className="w-4 h-4" />
          {savedMsg ? 'Saved to Patient File!' : 'Save All to Patient File'}
        </button>
      </form>
    </BottomSheet>
  );
};
