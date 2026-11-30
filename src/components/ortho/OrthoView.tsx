import React, { useState } from 'react';
import {
  Activity,
  Award,
  Box,
  CalendarPlus,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Plus,
  Ruler,
  Sliders,
  Smile,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import type {
  AngleClass,
  FacialAnatomyRecord,
  OrthoPhase,
  SkeletalClass,
} from '../../types/dental';
import { getOffsetDateISO, RBA_OFFICERS } from '../../data/seedData';
import { BottomSheet } from '../layout/BottomSheet';
import { OrthoAnatomy3D } from './OrthoAnatomy3D';

const PHASES: OrthoPhase[] = [
  'Leveling & Aligning',
  'Working & Space Closure',
  'Finishing & Detailing',
  'Retention',
];

const WIRE_PRESETS = [
  '0.014 Copper-NiTi',
  '0.018 NiTi',
  '16x22 Cu-NiTi',
  '17x25 TMA',
  '19x25 Stainless Steel (SS)',
  '0.0175 Braided SS (Settling)',
  'Essix / Bonded Lingual Retainer',
];

const ELASTIC_PRESETS = [
  'None',
  'Class II Bilateral 3/16" 4.5oz',
  'Class III Bilateral 3/16" 4.5oz',
  'Vertical Settling Triangle 1/8" 3.5oz',
  'Midline Asymmetric 1/4" 4.5oz',
];

export const OrthoView: React.FC = () => {
  const patients = useDentalStore((s) => s.patients);
  const appointments = useDentalStore((s) => s.appointments);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const initOrthoCase = useDentalStore((s) => s.initOrthoCase);
  const updateOrthoCase = useDentalStore((s) => s.updateOrthoCase);
  const setOrthoPhase = useDentalStore((s) => s.setOrthoPhase);
  const addOrthoVisit = useDentalStore((s) => s.addOrthoVisit);
  const updateCephMetrics = useDentalStore((s) => s.updateCephMetrics);
  const updateAboOgs = useDentalStore((s) => s.updateAboOgs);
  const updateFacialAnatomy = useDentalStore((s) => s.updateFacialAnatomy);
  const openPhotoSheet = useDentalStore((s) => s.openPhotoSheet);
  const addAppointment = useDentalStore((s) => s.addAppointment);

  const patient = patients.find((p) => p.id === activePatientId) ?? patients[0];
  const ortho = patient.ortho;
  const orthoPhotos = patient.photos ?? [];
  const nextAppt = appointments.find(
    (a) => a.patientId === patient.id && a.status !== 'completed'
  );

  const [subTab, setSubTab] = useState<
    'anatomy3d' | 'visits' | 'photos' | 'diagnosis' | 'facial' | 'ceph' | 'abo'
  >('visits');
  const [visitOpen, setVisitOpen] = useState(false);
  const [recallToast, setRecallToast] = useState<string | null>(null);

  // Visit Form
  const [phase, setPhase] = useState<OrthoPhase>(ortho?.currentPhase ?? 'Leveling & Aligning');
  const [upperWire, setUpperWire] = useState('19x25 Stainless Steel (SS)');
  const [lowerWire, setLowerWire] = useState('17x25 TMA');
  const [elastics, setElastics] = useState('Class II Bilateral 3/16" 4.5oz');
  const [procedures, setProcedures] = useState('');
  const [recallWeeks, setRecallWeeks] = useState(4);

  if (!ortho) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 text-center bg-[#0B1120]">
        <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/40 flex items-center justify-center mb-3">
          <Sliders className="w-7 h-7 text-amber-400" />
        </div>
        <h2 className="text-base font-bold text-slate-100">No Active Orthodontic Case</h2>
        <p className="text-xs text-slate-400 mt-1 max-w-xs">
          Initialize an international ABO / IOTN orthodontic record for {patient.rank}{' '}
          {patient.name}.
        </p>
        <button
          type="button"
          onClick={() => initOrthoCase(patient.id)}
          className="mt-4 px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs active:scale-95 transition"
        >
          Start Orthodontic Record
        </button>
      </div>
    );
  }

  const totalOgsDeductions = Object.values(ortho.aboOgs).reduce((a, b) => a + b, 0);
  const iotnNeedLabel =
    ortho.iotnDhc >= 4
      ? 'Definitive Need'
      : ortho.iotnDhc === 3
      ? 'Borderline Need'
      : 'Little / No Need';

  const handleSaveVisit = (e: React.FormEvent) => {
    e.preventDefault();
    addOrthoVisit(patient.id, {
      phase,
      upperWire,
      lowerWire,
      elastics,
      procedures: procedures.trim() || 'Archwire activation & bracket check.',
      clinician: RBA_OFFICERS[0].split(' (')[0],
      nextRecallWeeks: recallWeeks,
    });
    setVisitOpen(false);
    setProcedures('');
  };

  return (
    <div className="h-full flex flex-col lg:grid lg:grid-cols-12 lg:gap-4 lg:px-5 lg:py-3 overflow-hidden">
      {/* Left Column on Desktop (Full stack on Mobile) */}
      <div className="flex-1 min-h-0 flex flex-col lg:col-span-6 glass-card lg:rounded-3xl overflow-hidden">
        {/* Header & 4-Phase Stepper */}
        <div className="shrink-0 glass-panel border-x-0 border-t-0 px-3.5 pt-3 pb-2.5 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h1 className="text-sm font-bold text-slate-100">Orthodontic Record</h1>
                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[9px] font-bold">
                  {ortho.angleClass}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40 text-[9px] font-bold">
                  IOTN {ortho.iotnDhc}/{ortho.iotnAc}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate mt-0.5">
                {ortho.appliance} • Started {ortho.startDate}
              </p>
              <div className="mt-1 flex items-center gap-2 flex-wrap text-[10px]">
                <span className="px-2 py-0.5 rounded-lg bg-white/8 border border-white/10 text-sky-300 font-semibold">
                  {nextAppt
                    ? `Next Appt: ${nextAppt.date} ${nextAppt.time} (${nextAppt.chair})`
                    : 'Next Appt: Not scheduled'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const nextDate = getOffsetDateISO(recallWeeks * 7);
                    addAppointment({
                      patientId: patient.id,
                      procedure: 'Orthodontic Archwire & ABO Recall',
                      date: nextDate,
                      time: '10:30',
                      chair: 'Chair 2 (Surgery)',
                      officer: RBA_OFFICERS[0],
                      status: 'scheduled',
                      durationMin: 30,
                      priority: 'Routine',
                      notes: 'Booked from Ortho ABO Studio',
                    });
                    setRecallToast(`Next Ortho Recall booked for ${nextDate} at 10:30`);
                    setTimeout(() => setRecallToast(null), 2600);
                  }}
                  className="px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <CalendarPlus className="w-3 h-3" />
                  Book {recallWeeks}w Recall
                </button>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={openPhotoSheet}
                className="px-2.5 py-1.5 rounded-xl gemini-btn font-bold text-xs flex items-center gap-1 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Photo</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhase(ortho.currentPhase);
                  setVisitOpen(true);
                }}
                className="px-3 py-1.5 rounded-xl gemini-gold-btn font-bold text-xs flex items-center gap-1 active:scale-95 transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Visit
              </button>
            </div>
          </div>

          {recallToast && (
            <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-bold text-emerald-300">
              {recallToast}
            </div>
          )}

          {/* 4-Phase Biomechanical Stepper */}
          <div className="grid grid-cols-4 gap-1">
            {PHASES.map((p, idx) => {
              const active = ortho.currentPhase === p;
              const currentIdx = PHASES.indexOf(ortho.currentPhase);
              const done = idx < currentIdx;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setOrthoPhase(patient.id, p)}
                  className={`p-1.5 rounded-xl border text-left transition active:scale-95 ${
                    active
                      ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                      : done
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : 'bg-white/5 border-white/10 text-slate-500'
                  }`}
                >
                  <p className="text-[9px] font-mono font-bold">P{idx + 1}</p>
                  <p className="text-[9px] font-semibold leading-tight truncate">
                    {p.split(' &')[0]}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Sub-Tabs */}
          <div className="flex gap-1 overflow-x-auto no-scrollbar">
            {[
              { id: 'anatomy3d', label: '3D Face & Teeth', icon: Box, mobileOnly: true },
              { id: 'visits', label: `Wires (${ortho.visits.length})`, icon: Activity },
              { id: 'photos', label: `Photos (${orthoPhotos.length})`, icon: Camera },
              { id: 'facial', label: 'Facial Anatomy', icon: Smile },
              { id: 'diagnosis', label: 'IOTN & Occlusion', icon: ClipboardCheck },
              { id: 'ceph', label: 'Cephalometrics', icon: Ruler },
              { id: 'abo', label: `ABO OGS (${totalOgsDeductions})`, icon: Award },
            ].map((t) => {
              const Icon = t.icon;
              const active = subTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSubTab(t.id as typeof subTab)}
                  className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold flex items-center gap-1 shrink-0 border transition ${
                    t.mobileOnly ? 'lg:hidden' : ''
                  } ${
                    active
                      ? 'gemini-btn border-transparent'
                      : 'bg-white/5 text-slate-400 border-white/10'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Left Content */}
        <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-2.5 no-scrollbar">
          {subTab === 'anatomy3d' && (
            <div className="lg:hidden">
              <OrthoAnatomy3D ortho={ortho} />
            </div>
          )}

        {subTab === 'facial' && (() => {
          const facial: FacialAnatomyRecord = ortho.facial ?? {
            profile: 'Straight',
            verticalThirds: 'Balanced',
            symmetry: 'Symmetric',
            lipCompetence: 'Competent',
            nasolabialAngle: 100,
            smileArc: 'Consonant',
            incisorDisplayMm: 3,
            tmjStatus: 'Normal (No Clicking)',
            airway: 'Patent Nasal',
          };
          const patchFacial = (patch: Partial<FacialAnatomyRecord>) =>
            updateFacialAnatomy(patient.id, { ...facial, ...patch });

          return (
            <div className="p-3 rounded-2xl bg-slate-900/85 border border-slate-800 space-y-2.5">
              <p className="text-xs font-bold text-amber-300">
                Extraoral & Soft-Tissue Facial Anatomy
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                    Facial Profile
                  </label>
                  <select
                    value={facial.profile}
                    onChange={(e) =>
                      patchFacial({ profile: e.target.value as FacialAnatomyRecord['profile'] })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="Straight">Straight</option>
                    <option value="Convex">Convex</option>
                    <option value="Concave">Concave</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                    Vertical Thirds
                  </label>
                  <select
                    value={facial.verticalThirds}
                    onChange={(e) =>
                      patchFacial({
                        verticalThirds: e.target.value as FacialAnatomyRecord['verticalThirds'],
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="Balanced">Balanced</option>
                    <option value="Long Lower Face">Long Lower Face</option>
                    <option value="Short Lower Face">Short Lower Face</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                    Lip Competence
                  </label>
                  <select
                    value={facial.lipCompetence}
                    onChange={(e) =>
                      patchFacial({
                        lipCompetence: e.target.value as FacialAnatomyRecord['lipCompetence'],
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="Competent">Competent</option>
                    <option value="Potentially Competent">Potentially Competent</option>
                    <option value="Incompetent">Incompetent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                    Smile Arc
                  </label>
                  <select
                    value={facial.smileArc}
                    onChange={(e) =>
                      patchFacial({
                        smileArc: e.target.value as FacialAnatomyRecord['smileArc'],
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="Consonant">Consonant</option>
                    <option value="Flat">Flat</option>
                    <option value="Reverse">Reverse</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                    Nasolabial Angle (°)
                  </label>
                  <input
                    type="number"
                    value={facial.nasolabialAngle}
                    onChange={(e) =>
                      patchFacial({ nasolabialAngle: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-amber-300"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                    Incisor Display (mm)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={facial.incisorDisplayMm}
                    onChange={(e) =>
                      patchFacial({ incisorDisplayMm: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-amber-300"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                    TMJ Status
                  </label>
                  <select
                    value={facial.tmjStatus}
                    onChange={(e) =>
                      patchFacial({
                        tmjStatus: e.target.value as FacialAnatomyRecord['tmjStatus'],
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="Normal (No Clicking)">Normal (No Clicking)</option>
                    <option value="Right Click">Right Click</option>
                    <option value="Left Click">Left Click</option>
                    <option value="Bilateral Crepitus">Bilateral Crepitus</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                    Airway / Breathing
                  </label>
                  <select
                    value={facial.airway}
                    onChange={(e) =>
                      patchFacial({
                        airway: e.target.value as FacialAnatomyRecord['airway'],
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="Patent Nasal">Patent Nasal</option>
                    <option value="Mouth Breathing / Constricted">
                      Mouth Breathing / Constricted
                    </option>
                  </select>
                </div>
              </div>
            </div>
          );
        })()}

        {subTab === 'visits' && (
          <div className="space-y-2.5">
            {ortho.visits.length === 0 ? (
              <div className="text-center py-8 bg-slate-900/50 rounded-2xl border border-slate-800">
                <p className="text-xs text-slate-300 font-semibold">No archwire visits logged yet</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tap + Visit to log upper/lower wires & elastics.
                </p>
              </div>
            ) : (
              ortho.visits.map((v) => (
                <div
                  key={v.id}
                  className="p-3 rounded-2xl bg-slate-900/85 border border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[9px] font-bold">
                      {v.phase}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">{v.date}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                    <div className="p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
                      <span className="text-slate-500 block">Upper Wire</span>
                      <span className="text-sky-300 font-semibold">{v.upperWire}</span>
                    </div>
                    <div className="p-1.5 rounded-lg bg-slate-950/70 border border-slate-800">
                      <span className="text-slate-500 block">Lower Wire</span>
                      <span className="text-emerald-300 font-semibold">{v.lowerWire}</span>
                    </div>
                  </div>
                  <p className="text-[11px] text-amber-200/90">
                    <strong className="text-slate-400">Elastics:</strong> {v.elastics}
                  </p>
                  <p className="text-[11px] text-slate-300">{v.procedures}</p>
                  <div className="flex justify-between text-[10px] text-slate-500 pt-0.5">
                    <span>{v.clinician}</span>
                    <span>Recall: {v.nextRecallWeeks}w</span>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {subTab === 'diagnosis' && (
          <div className="space-y-3">
            <div className="p-3 rounded-2xl bg-slate-900/85 border border-slate-800 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                    Angle's Classification
                  </label>
                  <select
                    value={ortho.angleClass}
                    onChange={(e) =>
                      updateOrthoCase(patient.id, { angleClass: e.target.value as AngleClass })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="Class I">Class I</option>
                    <option value="Class II Div 1">Class II Div 1</option>
                    <option value="Class II Div 2">Class II Div 2</option>
                    <option value="Class III">Class III</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-semibold mb-1">
                    Skeletal Pattern
                  </label>
                  <select
                    value={ortho.skeletalClass}
                    onChange={(e) =>
                      updateOrthoCase(patient.id, {
                        skeletalClass: e.target.value as SkeletalClass,
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="Skeletal I">Skeletal I</option>
                    <option value="Skeletal II">Skeletal II</option>
                    <option value="Skeletal III">Skeletal III</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">IOTN DHC (1–5)</span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-base font-extrabold text-amber-300">
                      Grade {ortho.iotnDhc}
                    </span>
                    <span className="text-[9px] text-slate-400">{iotnNeedLabel}</span>
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">IOTN Aesthetic (1–10)</span>
                  <span className="text-base font-extrabold text-sky-300 mt-1 block">
                    AC {ortho.iotnAc} / 10
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[9px] text-slate-400 block">Overjet</span>
                  <span className="text-xs font-bold text-slate-100">{ortho.overjetMm} mm</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[9px] text-slate-400 block">Overbite</span>
                  <span className="text-xs font-bold text-slate-100">{ortho.overbiteMm} mm</span>
                </div>
                <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-[9px] text-slate-400 block">Midline</span>
                  <span className="text-[10px] font-bold text-slate-100 truncate block">
                    {ortho.midline}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {subTab === 'ceph' && (
          <div className="space-y-2">
            <p className="text-[11px] text-slate-400">
              Steiner / Tweed / Ricketts Lateral Cephalometric Analysis:
            </p>
            {(
              [
                { key: 'sna', label: 'SNA (°)', norm: '82° ± 2', min: 80, max: 84 },
                { key: 'snb', label: 'SNB (°)', norm: '80° ± 2', min: 78, max: 82 },
                { key: 'anb', label: 'ANB (°)', norm: '2° ± 2', min: 0, max: 4 },
                { key: 'fma', label: 'FMA (°)', norm: '25° ± 4', min: 21, max: 29 },
                { key: 'impa', label: 'IMPA (°)', norm: '90° ± 5', min: 85, max: 95 },
                { key: 'u1Pp', label: 'U1 to PP (°)', norm: '110° ± 5', min: 105, max: 115 },
                { key: 'eLineLower', label: 'Lower Lip E-Line (mm)', norm: '-2 ± 2', min: -4, max: 0 },
              ] as const
            ).map((m) => {
              const val = ortho.ceph[m.key];
              const status = val > m.max ? 'High' : val < m.min ? 'Low' : 'Normal';
              return (
                <div
                  key={m.key}
                  className="p-2.5 rounded-xl bg-slate-900/85 border border-slate-800 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-100">{m.label}</p>
                    <p className="text-[10px] text-slate-500">Norm: {m.norm}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        status === 'Normal'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {status}
                    </span>
                    <input
                      type="number"
                      step="0.5"
                      value={val}
                      onChange={(e) =>
                        updateCephMetrics(patient.id, {
                          ...ortho.ceph,
                          [m.key]: Number(e.target.value),
                        })
                      }
                      className="w-16 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-xs font-mono text-amber-300 text-right"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {subTab === 'abo' && (
          <div className="space-y-2.5">
            <div className="p-3 rounded-2xl bg-slate-900/90 border border-amber-500/30 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase text-amber-400">
                  ABO Objective Grading System (OGS)
                </p>
                <p className="text-xs text-slate-300">
                  Total Deductions: <strong className="text-white">{totalOgsDeductions}</strong> (≤27 Pass)
                </p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border ${
                  totalOgsDeductions <= 27
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                }`}
              >
                {totalOgsDeductions <= 27 ? 'ABO PASS' : 'NEEDS DETAILING'}
              </span>
            </div>

            {(
              [
                ['alignment', '1. Alignment & Rotations'],
                ['marginalRidges', '2. Marginal Ridges'],
                ['buccolingualInclination', '3. Buccolingual Inclination'],
                ['occlusalContacts', '4. Occlusal Contacts'],
                ['occlusalRelations', '5. Occlusal Relationships'],
                ['overjet', '6. Overjet'],
                ['interproximalContacts', '7. Interproximal Contacts'],
                ['rootAngulation', '8. Root Angulation (OPG)'],
              ] as const
            ).map(([key, label]) => (
              <div
                key={key}
                className="px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between"
              >
                <span className="text-xs text-slate-200 font-medium">{label}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      updateAboOgs(patient.id, {
                        ...ortho.aboOgs,
                        [key]: Math.max(0, ortho.aboOgs[key] - 1),
                      })
                    }
                    className="w-6 h-6 rounded-lg bg-slate-800 text-slate-200 font-bold text-xs"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-xs font-mono font-bold text-amber-300">
                    {ortho.aboOgs[key]}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateAboOgs(patient.id, {
                        ...ortho.aboOgs,
                        [key]: ortho.aboOgs[key] + 1,
                      })
                    }
                    className="w-6 h-6 rounded-lg bg-slate-800 text-slate-200 font-bold text-xs"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {subTab === 'photos' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold text-sky-300">
                Ortho Extraoral &amp; Intraoral Photos ({orthoPhotos.length})
              </p>
              <button
                type="button"
                onClick={openPhotoSheet}
                className="px-3 py-1.5 rounded-xl gemini-gold-btn text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                Click / Upload Ortho Photo
              </button>
            </div>
            {orthoPhotos.length === 0 ? (
              <div className="p-6 rounded-2xl glass-card text-center space-y-2">
                <Camera className="w-7 h-7 text-slate-400 mx-auto" />
                <p className="text-xs font-semibold text-slate-200">No ABO clinical photos yet</p>
                <p className="text-[11px] text-slate-400">
                  Capture Front, Side Profile, Smile, and Intraoral occlusal photos for ABO case records.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {orthoPhotos.map((ph) => (
                  <div key={ph.id} className="p-2 rounded-2xl glass-card space-y-1">
                    <img
                      src={ph.imageDataUrl}
                      alt={ph.slot}
                      className="w-full h-28 object-cover rounded-xl"
                    />
                    <p className="text-[10px] font-bold text-sky-300 truncate">{ph.slot}</p>
                    <p className="text-[9px] text-slate-400 truncate">{ph.timestamp}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        </div>
      </div>

      {/* Desktop Right Column: Dedicated Full-Height 3D Face, Skull, Braces & Real Photos */}
      <div className="hidden lg:flex lg:flex-col lg:col-span-6 glass-card rounded-3xl p-3.5 overflow-hidden">
        <OrthoAnatomy3D ortho={ortho} />
      </div>

      {/* Log Orthodontic Visit Bottom Sheet */}
      <BottomSheet
        open={visitOpen}
        onClose={() => setVisitOpen(false)}
        title="Log Orthodontic Adjustment"
        subtitle={`${patient.rank} ${patient.name} • ${ortho.appliance}`}
      >
        <form onSubmit={handleSaveVisit} className="space-y-3">
          <div>
            <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
              Treatment Phase
            </label>
            <select
              value={phase}
              onChange={(e) => setPhase(e.target.value as OrthoPhase)}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
            >
              {PHASES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                Upper Archwire
              </label>
              <select
                value={upperWire}
                onChange={(e) => setUpperWire(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
              >
                {WIRE_PRESETS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                Lower Archwire
              </label>
              <select
                value={lowerWire}
                onChange={(e) => setLowerWire(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
              >
                {WIRE_PRESETS.map((w) => (
                  <option key={w} value={w}>
                    {w}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="col-span-2">
              <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                Elastics / Mechanics
              </label>
              <select
                value={elastics}
                onChange={(e) => setElastics(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
              >
                {ELASTIC_PRESETS.map((el) => (
                  <option key={el} value={el}>
                    {el}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                Recall (Wks)
              </label>
              <input
                type="number"
                min={1}
                max={24}
                value={recallWeeks}
                onChange={(e) => setRecallWeeks(Number(e.target.value))}
                className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
              />
            </div>
          </div>

          <textarea
            rows={2}
            value={procedures}
            onChange={(e) => setProcedures(e.target.value)}
            placeholder="IPR, powerchain, bracket rebond, torque adjustments..."
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
          />

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-98"
          >
            <CheckCircle2 className="w-4 h-4" />
            Save Orthodontic Visit
          </button>
        </form>
      </BottomSheet>
    </div>
  );
};
