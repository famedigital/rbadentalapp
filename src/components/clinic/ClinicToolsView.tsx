import React, { useState } from 'react';
import {
  Activity,
  Award,
  Baby,
  Building2,
  CheckCircle2,
  FileText,
  Layers,
  Pill,
  RefreshCw,
  Scan,
  Scissors,
  Shield,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { RBA_OFFICERS } from '../../data/seedData';
import type { DentalDepartment } from '../../types/dental';
import { OrthoView } from '../ortho/OrthoView';

const RX_TEMPLATES = [
  {
    medication: 'Amoxicillin 500mg',
    dosage: '1 Capsule',
    frequency: 'TID',
    duration: '5 Days',
    instructions: 'Avoid if Penicillin-allergic. Complete full course.',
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
    instructions: 'For post-operative pain & inflammation.',
  },
  {
    medication: 'Chlorhexidine 0.12% Mouthwash',
    dosage: '15 ml',
    frequency: 'BID (Rinse 30s)',
    duration: '7 Days',
    instructions: 'Do not eat or drink for 30 mins after rinsing.',
  },
];

const VITA_SHADES = ['A1', 'A2', 'A3', 'A3.5', 'B1', 'B2', 'C2', 'D3'];
const LAB_STAGES = ['Prep & Scan', 'Try-In', 'Glaze', 'Cemented'];

const DEPARTMENTS: Array<{
  id: DentalDepartment;
  short: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
}> = [
  { id: 'Endodontics', short: 'Endo (RCT)', subtitle: 'Canals, Working Length & Obturation', icon: Activity },
  { id: 'Oral Surgery (OMFS)', short: 'Oral Surgery', subtitle: 'Impaction, Flap, Sutures & Duty', icon: Scissors },
  { id: 'Prosthodontics', short: 'Prostho', subtitle: 'Vita Shade Matrix & Lab Stages', icon: Award },
  { id: 'Implantology', short: 'Implants', subtitle: 'Bone Density, Torque & ISQ', icon: Wrench },
  { id: 'Periodontics', short: 'Perio', subtitle: '6-Site Depths, Furcation & BoP', icon: Layers },
  { id: 'Pediatric & Family', short: 'Pediatric', subtitle: 'Frankl Scale & Dependents Care', icon: Baby },
  { id: 'Restorative', short: 'Restorative', subtitle: 'GV Black, M/O/D/B/L & CAMBRA', icon: Sparkles },
  { id: 'Oral Radiology', short: 'Radiology', subtitle: 'CBCT, OPG & TMJ Screening', icon: Scan },
  { id: 'Military Readiness', short: 'RBA Readiness', subtitle: 'Class 1–4 & Mission Clearance', icon: Shield },
];

export const ClinicToolsView: React.FC = () => {
  const patients = useDentalStore((s) => s.patients);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const activeSpecialist = useDentalStore((s) => s.activeSpecialist);
  const setActiveSpecialist = useDentalStore((s) => s.setActiveSpecialist);
  const addSoapNote = useDentalStore((s) => s.addSoapNote);
  const addPerioRecord = useDentalStore((s) => s.addPerioRecord);
  const addPrescription = useDentalStore((s) => s.addPrescription);
  const addRadiograph = useDentalStore((s) => s.addRadiograph);
  const addSpecialtyRecord = useDentalStore((s) => s.addSpecialtyRecord);
  const resetDemoData = useDentalStore((s) => s.resetDemoData);
  const toolTab = useDentalStore((s) => s.activeClinicTool);
  const selectedDept = useDentalStore((s) => s.selectedDepartment);
  const setClinicTool = useDentalStore((s) => s.setClinicTool);

  const patient = patients.find((p) => p.id === activePatientId) ?? patients[0];

  const [deptTooth, setDeptTooth] = useState('36');
  const [deptSummary, setDeptSummary] = useState('');
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  // Endodontics specialized state
  const [endoVitality, setEndoVitality] = useState('Cold (+ Lingering)');
  const [endoCanals, setEndoCanals] = useState({
    MB: '20.5',
    ML: '20.0',
    D: '21.0',
    P: '',
  });
  const [endoMaf, setEndoMaf] = useState('25/.06 NiTi');
  const [endoObturation, setEndoObturation] = useState('Gutta-Percha + AH Plus');

  // Oral Surgery specialized state
  const [omfsClass, setOmfsClass] = useState('Mesioangular Impaction');
  const [omfsSteps, setOmfsSteps] = useState<string[]>(['Mucoperiosteal Flap', 'Tooth Sectioning']);
  const [omfsSuture, setOmfsSuture] = useState('3-0 Silk (2 interrupted)');
  const [omfsDuty, setOmfsDuty] = useState('48h Light Duty');

  // Prosthodontics specialized state
  const [prosthoType, setProsthoType] = useState('Monolithic Zirconia Crown');
  const [prosthoShade, setProsthoShade] = useState('A2');
  const [prosthoStage, setProsthoStage] = useState('Prep & Scan');

  // Implantology specialized state
  const [impSystem, setImpSystem] = useState('Straumann BLX 4.1 x 10mm');
  const [impBone, setImpBone] = useState('D2 (Dense-Porous Cortical)');
  const [impTorque, setImpTorque] = useState('35');
  const [impIsq, setImpIsq] = useState('74');

  // Periodontics specialized state
  const [perioDepths, setPerioDepths] = useState<[number, number, number, number, number, number]>([
    3, 2, 4, 3, 2, 3,
  ]);
  const [perioBop, setPerioBop] = useState(true);
  const [perioFurcation, setPerioFurcation] = useState('Grade I • Mobility 1');

  // Pediatric specialized state
  const [pedFrankl, setPedFrankl] = useState('4 (Definitely Positive)');
  const [pedCare, setPedCare] = useState('Pit & Fissure Sealant');

  // Restorative specialized state
  const [restClass, setRestClass] = useState('Class II');
  const [restSurfaces, setRestSurfaces] = useState<string[]>(['O', 'D']);
  const [restIsolation, setRestIsolation] = useState('Rubber Dam + Selective Etch');

  // Radiology / Readiness state
  const [radModality, setRadModality] = useState('OPG Panoramic');
  const [radTmj, setRadTmj] = useState('No clicking / Normal mucosa');
  const [readyClass, setReadyClass] = useState('Class 1 — Worldwide Deployable');
  const [readyClearance, setReadyClearance] = useState('Cleared for High-Altitude Post');

  // General SOAP / Perio / X-Ray sub-tabs
  const [subj, setSubj] = useState('');
  const [obj, setObj] = useState('');
  const [assess, setAssess] = useState('');
  const [plan, setPlan] = useState('');
  const [perioFdi, setPerioFdi] = useState('36');
  const [depths, setDepths] = useState<[number, number, number, number, number, number]>([
    3, 2, 3, 3, 2, 3,
  ]);
  const [bleeding, setBleeding] = useState(false);
  const [radType, setRadType] = useState<'OPG' | 'Periapical' | 'Bitewing' | 'CBCT'>('Periapical');
  const [radTooth, setRadTooth] = useState('36');
  const [radFindings, setRadFindings] = useState('');

  const flashSaved = (msg: string) => {
    setSavedBanner(msg);
    setTimeout(() => setSavedBanner(null), 2200);
  };

  const activeDeptConfig = DEPARTMENTS.find((d) => d.id === selectedDept) ?? DEPARTMENTS[0];
  const deptRecords = (patient.specialtyRecords ?? []).filter(
    (r) => r.department === selectedDept
  );

  const handleSaveDepartment = () => {
    let metrics: Record<string, string> = {};
    if (selectedDept === 'Endodontics') {
      const wl = Object.entries(endoCanals)
        .filter(([, v]) => v.trim())
        .map(([k, v]) => `${k}:${v}mm`)
        .join(' / ');
      metrics = {
        Vitality: endoVitality,
        'Working Length': wl || '20.5mm',
        MAF: endoMaf,
        Obturation: endoObturation,
      };
    } else if (selectedDept === 'Oral Surgery (OMFS)') {
      metrics = {
        Classification: omfsClass,
        Steps: omfsSteps.join(', ') || 'Simple',
        Sutures: omfsSuture,
        'Duty Clearance': omfsDuty,
      };
    } else if (selectedDept === 'Prosthodontics') {
      metrics = {
        Prosthesis: prosthoType,
        'Vita Shade': prosthoShade,
        'Lab Stage': prosthoStage,
      };
    } else if (selectedDept === 'Implantology') {
      metrics = {
        Fixture: impSystem,
        'Bone Density': impBone,
        Torque: `${impTorque} Ncm`,
        ISQ: impIsq,
      };
    } else if (selectedDept === 'Periodontics') {
      metrics = {
        '6-Pt Depths': perioDepths.join('/'),
        BoP: perioBop ? 'Positive' : 'Negative',
        Furcation: perioFurcation,
      };
    } else if (selectedDept === 'Pediatric & Family') {
      metrics = { Frankl: pedFrankl, Procedure: pedCare };
    } else if (selectedDept === 'Restorative') {
      metrics = {
        'GV Black': restClass,
        Surfaces: restSurfaces.join(''),
        Isolation: restIsolation,
      };
    } else if (selectedDept === 'Oral Radiology') {
      metrics = { Modality: radModality, 'TMJ & Mucosa': radTmj };
    } else {
      metrics = { Readiness: readyClass, Clearance: readyClearance };
    }

    addSpecialtyRecord(patient.id, {
      department: selectedDept,
      toothFdi: deptTooth ? Number(deptTooth) : undefined,
      summary: deptSummary.trim() || `${selectedDept} clinical record saved.`,
      metrics,
      clinician: activeSpecialist,
    });
    setDeptSummary('');
    flashSaved(`${activeDeptConfig.short} record saved`);
  };

  const classCounts = {
    'Class 1': patients.filter((p) => p.readinessClass === 'Class 1').length,
    'Class 2': patients.filter((p) => p.readinessClass === 'Class 2').length,
    'Class 3': patients.filter((p) => p.readinessClass === 'Class 3').length,
    'Class 4': patients.filter((p) => p.readinessClass === 'Class 4').length,
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="shrink-0 glass-panel border-x-0 border-t-0 px-3.5 lg:px-6 pt-3 pb-2.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="min-w-0">
            <h1 className="text-sm lg:text-base font-extrabold gemini-text truncate">
              Departments & Specialist Workspaces
            </h1>
            <p className="text-[11px] text-slate-400 truncate">
              Patient: <span className="text-sky-300 font-semibold">{patient.rank} {patient.name}</span>
            </p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <select
              aria-label="Active Specialist Doctor"
              value={activeSpecialist}
              onChange={(e) => setActiveSpecialist(e.target.value)}
              className="px-2.5 py-1.5 rounded-xl glass-card text-[10px] font-bold text-sky-200 max-w-[190px]"
            >
              {RBA_OFFICERS.map((off) => (
                <option key={off} value={off.split(' (')[0]}>
                  {off}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                flashSaved('Clinic demo data restored');
              }}
              className="px-2.5 py-1.5 rounded-xl glass-card text-[10px] font-semibold text-slate-300 flex items-center gap-1 active:scale-95 shrink-0"
            >
              <RefreshCw className="w-3 h-3" />
              Reset
            </button>
          </div>
        </div>

        {/* Tool Tabs */}
        <div className="flex gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'departments', label: 'Departments (9)', icon: Building2 },
            { id: 'ortho', label: 'Ortho (ABO)', icon: Award },
            { id: 'overview', label: 'Readiness', icon: Shield },
            { id: 'soap', label: 'SOAP', icon: FileText },
            { id: 'perio', label: 'Perio 6-Pt', icon: Activity },
            { id: 'rx', label: 'Rx', icon: Pill },
            { id: 'xray', label: 'X-Ray', icon: Scan },
          ].map((t) => {
            const Icon = t.icon;
            const active = toolTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setClinicTool(t.id as typeof toolTab)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1 shrink-0 border transition ${
                  active
                    ? 'gemini-btn border-transparent'
                    : 'glass-card text-slate-400 border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {toolTab === 'ortho' ? (
        <div className="flex-1 min-h-0">
          <OrthoView />
        </div>
      ) : (
        <>
          {savedBanner && (
            <div className="mx-3.5 lg:mx-6 mt-2.5 px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs font-semibold text-emerald-200 flex items-center gap-2 shrink-0">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              {savedBanner}
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-3.5 lg:px-6 py-3 space-y-3 no-scrollbar">
            {toolTab === 'departments' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                {/* Left Column: 9-Department Selector + Tailored Specialist Workspace */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-1.5">
                    {DEPARTMENTS.map((dept) => {
                      const Icon = dept.icon;
                      const active = selectedDept === dept.id;
                      return (
                        <button
                          key={dept.id}
                          type="button"
                          onClick={() => setClinicTool('departments', dept.id)}
                          className={`p-2 rounded-xl border text-left transition active:scale-95 ${
                            active
                              ? 'glass-card-glow border-sky-400/50 text-sky-200'
                              : 'glass-card text-slate-300 border-white/10'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 mb-1 ${active ? 'text-sky-300' : 'text-slate-400'}`}
                          />
                          <p className="text-[10px] font-bold leading-tight truncate">{dept.short}</p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Tailored Department-Specific UI */}
                  <div className="p-3.5 rounded-2xl glass-card space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-xs font-extrabold gemini-text">
                          {activeDeptConfig.id} Workspace
                        </h2>
                        <p className="text-[10px] text-slate-400">{activeDeptConfig.subtitle}</p>
                      </div>
                      <input
                        type="number"
                        placeholder="Tooth #"
                        value={deptTooth}
                        onChange={(e) => setDeptTooth(e.target.value)}
                        className="w-16 px-2 py-1 rounded-lg bg-slate-950/70 border border-white/15 text-[11px] font-mono text-sky-300 text-center"
                      />
                    </div>

                    {/* 1. ENDODONTICS: Multi-Canal Working Length Table */}
                    {selectedDept === 'Endodontics' && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={endoVitality}
                            onChange={(e) => setEndoVitality(e.target.value)}
                            className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                          >
                            <option>Cold (+ Lingering)</option>
                            <option>Cold (- Non-Vital)</option>
                            <option>EPT Positive</option>
                            <option>Percussion (+)</option>
                          </select>
                          <input
                            type="text"
                            value={endoMaf}
                            onChange={(e) => setEndoMaf(e.target.value)}
                            placeholder="MAF (e.g. 25/.06)"
                            className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                            Canal Working Lengths (mm)
                          </span>
                          <div className="grid grid-cols-4 gap-1.5">
                            {(['MB', 'ML', 'D', 'P'] as const).map((canal) => (
                              <div
                                key={canal}
                                className="p-1.5 rounded-xl bg-white/5 border border-white/10 text-center"
                              >
                                <span className="text-[9px] font-bold text-sky-300 block">
                                  {canal}
                                </span>
                                <input
                                  type="text"
                                  placeholder="mm"
                                  value={endoCanals[canal]}
                                  onChange={(e) =>
                                    setEndoCanals((c) => ({ ...c, [canal]: e.target.value }))
                                  }
                                  className="w-full mt-0.5 bg-transparent text-xs font-mono text-center text-white focus:outline-none"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                        <select
                          value={endoObturation}
                          onChange={(e) => setEndoObturation(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                        >
                          <option>Gutta-Percha + AH Plus</option>
                          <option>Bioceramic Sealer (Warm Vertical)</option>
                          <option>Ca(OH)2 Intracanal Medicament</option>
                          <option>MTA Apexification</option>
                        </select>
                      </div>
                    )}

                    {/* 2. ORAL SURGERY (OMFS): Operative Board */}
                    {selectedDept === 'Oral Surgery (OMFS)' && (
                      <div className="space-y-2.5">
                        <select
                          value={omfsClass}
                          onChange={(e) => setOmfsClass(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                        >
                          <option>Simple Extraction</option>
                          <option>Mesioangular Impaction</option>
                          <option>Horizontal Impaction</option>
                          <option>Alveolar Trauma / IMF</option>
                        </select>
                        <div className="flex flex-wrap gap-1.5">
                          {['Mucoperiosteal Flap', 'Bone Removal', 'Tooth Sectioning', 'Biopsy'].map(
                            (step) => {
                              const active = omfsSteps.includes(step);
                              return (
                                <button
                                  key={step}
                                  type="button"
                                  onClick={() =>
                                    setOmfsSteps((prev) =>
                                      prev.includes(step)
                                        ? prev.filter((s) => s !== step)
                                        : [...prev, step]
                                    )
                                  }
                                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                                    active
                                      ? 'gemini-btn border-transparent'
                                      : 'bg-white/5 text-slate-400 border-white/10'
                                  }`}
                                >
                                  {step}
                                </button>
                              );
                            }
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={omfsSuture}
                            onChange={(e) => setOmfsSuture(e.target.value)}
                            placeholder="Sutures"
                            className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                          />
                          <select
                            value={omfsDuty}
                            onChange={(e) => setOmfsDuty(e.target.value)}
                            className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                          >
                            <option>Fit for Duty</option>
                            <option>48h Light Duty</option>
                            <option>7-Day Field Exemption</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {/* 3. PROSTHODONTICS: Vita Shade Matrix & Lab Stages */}
                    {selectedDept === 'Prosthodontics' && (
                      <div className="space-y-2.5">
                        <select
                          value={prosthoType}
                          onChange={(e) => setProsthoType(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                        >
                          <option>Monolithic Zirconia Crown</option>
                          <option>E.max Ceramic Veneer</option>
                          <option>3-Unit PFM Bridge</option>
                          <option>Cast Partial Denture</option>
                          <option>Complete Denture</option>
                        </select>
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                            Vita Classical Shade Matrix
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {VITA_SHADES.map((sh) => (
                              <button
                                key={sh}
                                type="button"
                                onClick={() => setProsthoShade(sh)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border ${
                                  prosthoShade === sh
                                    ? 'gemini-gold-btn border-transparent'
                                    : 'bg-white/5 text-slate-300 border-white/10'
                                }`}
                              >
                                {sh}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-4 gap-1">
                          {LAB_STAGES.map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setProsthoStage(st)}
                              className={`py-1.5 px-1 rounded-lg text-[9px] font-bold border ${
                                prosthoStage === st
                                  ? 'gemini-btn border-transparent'
                                  : 'bg-white/5 text-slate-400 border-white/10'
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 4. IMPLANTOLOGY: Torque, ISQ & Bone Density */}
                    {selectedDept === 'Implantology' && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={impSystem}
                            onChange={(e) => setImpSystem(e.target.value)}
                            className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                          >
                            <option>Straumann BLX 4.1 x 10mm</option>
                            <option>NobelActive 4.3 x 11.5mm</option>
                            <option>Osstem TSIII 4.0 x 10mm</option>
                          </select>
                          <select
                            value={impBone}
                            onChange={(e) => setImpBone(e.target.value)}
                            className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                          >
                            <option>D1 (Dense Cortical)</option>
                            <option>D2 (Dense-Porous Cortical)</option>
                            <option>D3 (Porous Trabecular)</option>
                            <option>D4 (Fine Trabecular)</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                            <span className="text-[10px] text-slate-400 block">
                              Insertion Torque (Ncm)
                            </span>
                            <input
                              type="number"
                              value={impTorque}
                              onChange={(e) => setImpTorque(e.target.value)}
                              className="w-full mt-0.5 bg-transparent text-sm font-mono font-bold text-sky-300 focus:outline-none"
                            />
                          </div>
                          <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                            <span className="text-[10px] text-slate-400 block">
                              ISQ Stability (0–100)
                            </span>
                            <input
                              type="number"
                              value={impIsq}
                              onChange={(e) => setImpIsq(e.target.value)}
                              className="w-full mt-0.5 bg-transparent text-sm font-mono font-bold text-emerald-300 focus:outline-none"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 5. PERIODONTICS: Color-Coded 6-Site Depths */}
                    {selectedDept === 'Periodontics' && (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                          {(['MB', 'B', 'DB', 'ML', 'L', 'DL'] as const).map((site, idx) => {
                            const val = perioDepths[idx];
                            const color =
                              val >= 6
                                ? 'text-rose-400 border-rose-500/40'
                                : val >= 4
                                ? 'text-amber-300 border-amber-500/40'
                                : 'text-emerald-300 border-emerald-500/30';
                            return (
                              <div
                                key={site}
                                className={`p-1.5 rounded-xl bg-white/5 border text-center ${color}`}
                              >
                                <span className="text-[9px] font-bold block">{site}</span>
                                <input
                                  type="number"
                                  min={1}
                                  max={12}
                                  value={val}
                                  onChange={(e) => {
                                    const next = [...perioDepths] as typeof perioDepths;
                                    next[idx] = Number(e.target.value);
                                    setPerioDepths(next);
                                  }}
                                  className="w-full bg-transparent text-xs font-mono font-bold text-center focus:outline-none"
                                />
                              </div>
                            );
                          })}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPerioBop((b) => !b)}
                            className={`py-2 rounded-xl border text-xs font-bold ${
                              perioBop
                                ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                                : 'bg-white/5 border-white/10 text-slate-300'
                            }`}
                          >
                            BoP: {perioBop ? 'Positive (+)' : 'Negative (-)'}
                          </button>
                          <select
                            value={perioFurcation}
                            onChange={(e) => setPerioFurcation(e.target.value)}
                            className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                          >
                            <option>None / Mobility 0</option>
                            <option>Grade I • Mobility 1</option>
                            <option>Grade II • Mobility 2</option>
                            <option>Grade III • Mobility 3</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {/* 6. PEDIATRIC: Frankl Scale */}
                    {selectedDept === 'Pediatric & Family' && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-4 gap-1.5">
                          {[
                            '1 (Neg--)',
                            '2 (Neg-)',
                            '3 (Pos+)',
                            '4 (Pos++)',
                          ].map((f) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => setPedFrankl(f)}
                              className={`py-1.5 rounded-xl text-[10px] font-bold border ${
                                pedFrankl.startsWith(f[0])
                                  ? 'gemini-btn border-transparent'
                                  : 'bg-white/5 text-slate-300 border-white/10'
                              }`}
                            >
                              Frankl {f}
                            </button>
                          ))}
                        </div>
                        <select
                          value={pedCare}
                          onChange={(e) => setPedCare(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                        >
                          <option>Pit & Fissure Sealant</option>
                          <option>5% NaF Fluoride Varnish</option>
                          <option>MTA Pulpotomy</option>
                          <option>Stainless Steel Crown (SSC)</option>
                        </select>
                      </div>
                    )}

                    {/* 7. RESTORATIVE: GV Black + Surfaces */}
                    {selectedDept === 'Restorative' && (
                      <div className="space-y-2">
                        <div className="grid grid-cols-6 gap-1">
                          {['Class I', 'Class II', 'Class III', 'Class IV', 'Class V', 'Class VI'].map(
                            (cls) => (
                              <button
                                key={cls}
                                type="button"
                                onClick={() => setRestClass(cls)}
                                className={`py-1.5 rounded-lg text-[9px] font-bold border ${
                                  restClass === cls
                                    ? 'gemini-btn border-transparent'
                                    : 'bg-white/5 text-slate-300 border-white/10'
                                }`}
                              >
                                {cls.replace('Class ', 'C')}
                              </button>
                            )
                          )}
                        </div>
                        <div className="flex gap-1.5">
                          {['M', 'O', 'D', 'B', 'L'].map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() =>
                                setRestSurfaces((prev) =>
                                  prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                                )
                              }
                              className={`w-9 h-8 rounded-lg text-xs font-mono font-bold border ${
                                restSurfaces.includes(s)
                                  ? 'gemini-gold-btn border-transparent'
                                  : 'bg-white/5 text-slate-400 border-white/10'
                              }`}
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                        <select
                          value={restIsolation}
                          onChange={(e) => setRestIsolation(e.target.value)}
                          className="w-full px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                        >
                          <option>Rubber Dam + Selective Etch</option>
                          <option>Rubber Dam + Total Etch</option>
                          <option>Cotton Roll + GIC</option>
                        </select>
                      </div>
                    )}

                    {/* 8. ORAL RADIOLOGY */}
                    {selectedDept === 'Oral Radiology' && (
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={radModality}
                          onChange={(e) => setRadModality(e.target.value)}
                          className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                        >
                          <option>OPG Panoramic</option>
                          <option>Periapical RVG</option>
                          <option>CBCT 3D Volume</option>
                          <option>Bitewing</option>
                        </select>
                        <input
                          type="text"
                          value={radTmj}
                          onChange={(e) => setRadTmj(e.target.value)}
                          placeholder="TMJ & Mucosa"
                          className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                        />
                      </div>
                    )}

                    {/* 9. MILITARY READINESS */}
                    {selectedDept === 'Military Readiness' && (
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={readyClass}
                          onChange={(e) => setReadyClass(e.target.value)}
                          className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                        >
                          <option>Class 1 — Worldwide Deployable</option>
                          <option>Class 2 — Minor Tx Needed</option>
                          <option>Class 3 — Urgent / Non-Deployable</option>
                          <option>Class 4 — Annual Exam Overdue</option>
                        </select>
                        <input
                          type="text"
                          value={readyClearance}
                          onChange={(e) => setReadyClearance(e.target.value)}
                          placeholder="Mission Clearance"
                          className="px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100"
                        />
                      </div>
                    )}

                    <textarea
                      rows={2}
                      value={deptSummary}
                      onChange={(e) => setDeptSummary(e.target.value)}
                      placeholder={`${activeDeptConfig.short} clinical notes & protocol...`}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-100 placeholder:text-slate-500"
                    />

                    <button
                      type="button"
                      onClick={handleSaveDepartment}
                      className="w-full py-2.5 rounded-xl gemini-btn font-bold text-xs flex items-center justify-center gap-1.5 active:scale-98"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      Save {activeDeptConfig.short} Record
                    </button>
                  </div>
                </div>

                {/* Right Column: Recent Logs for Selected Department */}
                <div className="lg:col-span-5 space-y-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {activeDeptConfig.short} History ({deptRecords.length})
                  </p>
                  {deptRecords.length === 0 ? (
                    <div className="p-6 rounded-2xl glass-card text-center">
                      <p className="text-xs font-semibold text-slate-300">
                        No {activeDeptConfig.short} logs yet
                      </p>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Complete the specialist form to log directly to {patient.rank}{' '}
                        {patient.name}'s file.
                      </p>
                    </div>
                  ) : (
                    deptRecords.map((rec) => (
                      <div
                        key={rec.id}
                        className="p-3 rounded-2xl glass-card space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-sky-300">
                            {rec.department}
                            {rec.toothFdi ? ` • #${rec.toothFdi}` : ''}
                          </span>
                          <span className="font-mono text-slate-500">{rec.date}</span>
                        </div>
                        <p className="text-xs text-slate-100 font-medium">{rec.summary}</p>
                        <div className="flex flex-wrap gap-1 pt-0.5">
                          {Object.entries(rec.metrics).map(([k, v]) => (
                            <span
                              key={k}
                              className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] text-slate-300"
                            >
                              <strong className="text-slate-400">{k}:</strong> {v}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {toolTab === 'overview' && (
              <div className="space-y-3">
                <div className="p-3.5 rounded-2xl glass-card-glow">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    RBA Dental Readiness Overview
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    NATO / Military Dental Fitness Classification across {patients.length} active records
                  </p>
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30">
                      <p className="text-[10px] text-emerald-300 font-semibold">Class 1 (Deployable)</p>
                      <p className="text-lg font-extrabold text-white">{classCounts['Class 1']}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/30">
                      <p className="text-[10px] text-sky-300 font-semibold">Class 2 (Minor Tx)</p>
                      <p className="text-lg font-extrabold text-white">{classCounts['Class 2']}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                      <p className="text-[10px] text-amber-300 font-semibold">Class 3 (Urgent Tx)</p>
                      <p className="text-lg font-extrabold text-white">{classCounts['Class 3']}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30">
                      <p className="text-[10px] text-rose-300 font-semibold">Class 4 (Exam Due)</p>
                      <p className="text-lg font-extrabold text-white">{classCounts['Class 4']}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {toolTab === 'soap' && (
              <div className="space-y-2.5 max-w-2xl">
                <textarea
                  rows={2}
                  value={subj}
                  onChange={(e) => setSubj(e.target.value)}
                  placeholder="S — Subjective (Chief complaint, pain history)..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
                />
                <textarea
                  rows={2}
                  value={obj}
                  onChange={(e) => setObj(e.target.value)}
                  placeholder="O — Objective (Clinical exam, vitality, percussion)..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
                />
                <textarea
                  rows={2}
                  value={assess}
                  onChange={(e) => setAssess(e.target.value)}
                  placeholder="A — Assessment (ICD-10 diagnosis)..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
                />
                <textarea
                  rows={2}
                  value={plan}
                  onChange={(e) => setPlan(e.target.value)}
                  placeholder="P — Plan (Procedure, Rx, follow-up)..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!subj.trim() && !assess.trim()) return;
                    addSoapNote(patient.id, {
                      clinician: activeSpecialist,
                      subjective: subj.trim() || 'Routine evaluation',
                      objective: obj.trim() || 'NAD',
                      assessment: assess.trim() || 'Stable',
                      plan: plan.trim() || 'Continue routine care',
                    });
                    setSubj('');
                    setObj('');
                    setAssess('');
                    setPlan('');
                    flashSaved('SOAP note saved to patient history');
                  }}
                  className="w-full py-2.5 rounded-xl gemini-btn font-bold text-xs active:scale-98"
                >
                  Save SOAP Note
                </button>
              </div>
            )}

            {toolTab === 'perio' && (
              <div className="space-y-3 max-w-2xl">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                      Tooth (FDI)
                    </label>
                    <input
                      type="number"
                      value={perioFdi}
                      onChange={(e) => setPerioFdi(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
                    />
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => setBleeding((b) => !b)}
                      className={`w-full py-2 rounded-xl border text-xs font-bold transition ${
                        bleeding
                          ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                          : 'bg-slate-900 border-slate-700 text-slate-300'
                      }`}
                    >
                      BoP: {bleeding ? 'Positive (+)' : 'Negative (-)'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {(['MB', 'B', 'DB', 'ML', 'L', 'DL'] as const).map((site, idx) => (
                    <div key={site} className="p-2 rounded-xl glass-card">
                      <span className="text-[10px] text-slate-400 font-bold">{site} (mm)</span>
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={depths[idx]}
                        onChange={(e) => {
                          const next = [...depths] as typeof depths;
                          next[idx] = Number(e.target.value);
                          setDepths(next);
                        }}
                        className="w-full mt-1 px-2 py-1 rounded-lg bg-slate-950/70 text-xs font-mono text-sky-300"
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    addPerioRecord(patient.id, {
                      toothFdi: Number(perioFdi) || 36,
                      depths,
                      bleeding,
                      recessionMm: 0,
                    });
                    flashSaved(`6-point Perio logged for #${perioFdi}`);
                  }}
                  className="w-full py-2.5 rounded-xl gemini-btn font-bold text-xs active:scale-98"
                >
                  Record 6-Point Pocket Depths
                </button>
              </div>
            )}

            {toolTab === 'rx' && (
              <div className="space-y-2.5 max-w-2xl">
                <p className="text-[11px] text-slate-400">
                  1-Tap RBA Formulary Prescriptions (checks patient allergies):
                </p>
                {RX_TEMPLATES.map((tpl) => (
                  <div
                    key={tpl.medication}
                    className="p-3 rounded-2xl glass-card flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-100">{tpl.medication}</p>
                      <p className="text-[10px] text-slate-400">
                        {tpl.dosage} • {tpl.frequency} • {tpl.duration}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addPrescription(patient.id, {
                          ...tpl,
                          prescriber: activeSpecialist,
                        });
                        flashSaved(`Prescribed ${tpl.medication}`);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-[11px] shrink-0 active:scale-95"
                    >
                      Issue Rx
                    </button>
                  </div>
                ))}
              </div>
            )}

            {toolTab === 'xray' && (
              <div className="space-y-2.5 max-w-2xl">
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={radType}
                    onChange={(e) => setRadType(e.target.value as typeof radType)}
                    className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
                  >
                    <option value="Periapical">Periapical</option>
                    <option value="OPG">OPG (Panoramic)</option>
                    <option value="Bitewing">Bitewing</option>
                    <option value="CBCT">CBCT 3D</option>
                  </select>
                  <input
                    type="number"
                    placeholder="Tooth FDI (optional)"
                    value={radTooth}
                    onChange={(e) => setRadTooth(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
                  />
                </div>
                <textarea
                  rows={3}
                  value={radFindings}
                  onChange={(e) => setRadFindings(e.target.value)}
                  placeholder="Radiographic findings (lamina dura, bone level, periapical status)..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!radFindings.trim()) return;
                    addRadiograph(patient.id, {
                      type: radType,
                      toothFdi: radTooth ? Number(radTooth) : undefined,
                      findings: radFindings.trim(),
                      clinician: activeSpecialist,
                    });
                    setRadFindings('');
                    flashSaved(`${radType} findings logged`);
                  }}
                  className="w-full py-2.5 rounded-xl gemini-btn font-bold text-xs active:scale-98"
                >
                  Save Radiograph Log
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
