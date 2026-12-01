import React, { useRef, useState } from 'react';
import {
  Activity,
  Camera,
  Check,
  CheckCircle2,
  ClipboardList,
  Edit3,
  History,
  Stethoscope,
  Trash2,
  Wrench,
} from 'lucide-react';
import { BottomSheet } from '../layout/BottomSheet';
import { SingleTooth3DPreview } from './SingleTooth3DPreview';
import { STATUS_CONFIG, TEETH_BY_FDI } from '../../data/teethMetadata';
import { RBA_OFFICERS } from '../../data/seedData';
import { useDentalStore } from '../../store/useDentalStore';
import type { LogKind, ToothPhoto, ToothStatus } from '../../types/dental';

const ALL_STATUSES: ToothStatus[] = [
  'healthy',
  'caries',
  'filling',
  'crown',
  'rct',
  'implant',
  'fracture',
  'impacted',
  'missing',
];

const SURFACES: Array<'M' | 'O' | 'D' | 'B' | 'L'> = ['M', 'O', 'D', 'B', 'L'];

const QUICK_DIAGNOSES = [
  { code: 'K02.1', label: 'Dentinal Caries' },
  { code: 'K04.0', label: 'Acute Pulpitis' },
  { code: 'K04.7', label: 'Periapical Abscess' },
  { code: 'K05.3', label: 'Chronic Periodontitis' },
  { code: 'K03.8', label: 'Cracked Tooth / Attrition' },
  { code: 'K01.1', label: 'Impacted Tooth' },
];

const QUICK_TREATMENTS: Array<{ label: string; status: ToothStatus; material: string }> = [
  { label: 'Composite Restoration', status: 'filling', material: 'Filtek Z350 A2' },
  { label: 'Root Canal Therapy (RCT)', status: 'rct', material: 'Gutta-Percha + AH Plus' },
  { label: 'Zirconia Full Crown', status: 'crown', material: 'Monolithic Zirconia A2' },
  { label: 'Titanium Implant', status: 'implant', material: 'Titanium Grade 4' },
  { label: 'Simple / Surgical Extraction', status: 'missing', material: 'Hemostatic Sponge' },
  { label: 'Scaling & Fluoride Varnish', status: 'healthy', material: '5% NaF Varnish' },
];

function compressToothPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 900;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = reject;
      img.src = reader.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const ToothInspectorSheet: React.FC = () => {
  const selectedToothFdi = useDentalStore((s) => s.selectedToothFdi);
  const selectTooth = useDentalStore((s) => s.selectTooth);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const patients = useDentalStore((s) => s.patients);
  const numberingSystem = useDentalStore((s) => s.numberingSystem);
  const updateToothStatus = useDentalStore((s) => s.updateToothStatus);
  const addToothLog = useDentalStore((s) => s.addToothLog);
  const updateToothLog = useDentalStore((s) => s.updateToothLog);
  const deleteToothLog = useDentalStore((s) => s.deleteToothLog);
  const addToothPhoto = useDentalStore((s) => s.addToothPhoto);
  const deleteToothPhoto = useDentalStore((s) => s.deleteToothPhoto);

  const [tab, setTab] = useState<'history' | 'photos' | 'symptom' | 'diagnosis' | 'treatment'>(
    'history'
  );
  const [editingLogId, setEditingLogId] = useState<string | null>(null);
  const [editLogTitle, setEditLogTitle] = useState('');
  const [editLogDetails, setEditLogDetails] = useState('');
  const [editLogCode, setEditLogCode] = useState('');
  const [painScale, setPainScale] = useState(3);
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');
  const [code, setCode] = useState('');
  const [selectedSurfaces, setSelectedSurfaces] = useState<Array<'M' | 'O' | 'D' | 'B' | 'L'>>([
    'O',
  ]);
  const [vitality, setVitality] = useState('Vital (Normal)');
  const [percussion, setPercussion] = useState('Negative (-)');
  const [anesthesia, setAnesthesia] = useState('2% Lidocaine 1:100k');
  const [isolation, setIsolation] = useState('Rubber Dam');
  const [material, setMaterial] = useState('');
  const [postOp, setPostOp] = useState('Avoid hard food for 2h; analgesics PRN.');
  const [officer, setOfficer] = useState(RBA_OFFICERS[0]);
  const [targetStatus, setTargetStatus] = useState<ToothStatus | ''>('');

  // Before / After Tooth Photo state
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [pendingPhase, setPendingPhase] = useState<'Before' | 'After'>('Before');
  const [photoCaption, setPhotoCaption] = useState('');
  const [zoomPhoto, setZoomPhoto] = useState<ToothPhoto | null>(null);

  if (!selectedToothFdi) return null;

  const meta = TEETH_BY_FDI[selectedToothFdi];
  const patient = patients.find((p) => p.id === activePatientId) ?? patients[0];
  const record = patient.teeth[selectedToothFdi] ?? {
    fdi: selectedToothFdi,
    status: 'healthy' as ToothStatus,
    logs: [],
    photos: [],
  };
  const toothPhotos = record.photos ?? [];
  const beforePhoto = toothPhotos.find((p) => p.phase === 'Before');
  const afterPhoto = toothPhotos.find((p) => p.phase === 'After');

  const statusCfg = STATUS_CONFIG[record.status];
  const displayNum = numberingSystem === 'FDI' ? meta.fdi : meta.universal;

  const toggleSurface = (surf: 'M' | 'O' | 'D' | 'B' | 'L') => {
    setSelectedSurfaces((prev) =>
      prev.includes(surf) ? prev.filter((s) => s !== surf) : [...prev, surf]
    );
  };

  const triggerPhotoCapture = (phase: 'Before' | 'After') => {
    setPendingPhase(phase);
    if (photoInputRef.current) {
      photoInputRef.current.value = '';
      photoInputRef.current.click();
    }
  };

  const handlePhotoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressToothPhoto(file);
    addToothPhoto(patient.id, selectedToothFdi, {
      phase: pendingPhase,
      imageDataUrl: dataUrl,
      caption: photoCaption.trim() || `Tooth #${displayNum} — ${pendingPhase} Tx`,
      clinician: officer.split(' (')[0],
    });
    setPhotoCaption('');
  };

  const handleSaveLog = (kind: LogKind) => {
    if (!title.trim()) return;
    addToothLog(patient.id, selectedToothFdi, {
      kind,
      title: title.trim(),
      details: details.trim() || 'Recorded as per clinical protocol at RBA Dental Clinic.',
      severity: kind === 'symptom' ? painScale : undefined,
      code: kind === 'diagnosis' && code ? code : undefined,
      surfaces: selectedSurfaces.length > 0 ? selectedSurfaces : undefined,
      vitality: kind === 'diagnosis' ? vitality : undefined,
      percussion: kind === 'diagnosis' ? percussion : undefined,
      anesthesia: kind === 'treatment' ? anesthesia : undefined,
      isolation: kind === 'treatment' ? isolation : undefined,
      material: kind === 'treatment' && material ? material : undefined,
      postOp: kind === 'treatment' && postOp ? postOp : undefined,
      clinician: officer.split(' (')[0],
      statusAfter: targetStatus || undefined,
    });
    setTitle('');
    setDetails('');
    setCode('');
    setMaterial('');
    setTargetStatus('');
    setTab('history');
  };

  return (
    <>
      <BottomSheet
        open={Boolean(selectedToothFdi)}
        onClose={() => selectTooth(null)}
        wide
        title={`Tooth #${displayNum} — ${meta.name}`}
        subtitle={`FDI ${meta.fdi} • Universal #${meta.universal} • ${patient.rank} ${patient.name}`}
        headerBadge={
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusCfg.badgeBg} ${statusCfg.badgeText} ${statusCfg.border}`}
          >
            {statusCfg.label}
          </span>
        }
      >
        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhotoFile}
          className="hidden"
        />

        <div className="lg:grid lg:grid-cols-12 lg:gap-5 items-start">
          {/* Desktop Left Column: Interactive 3D Close-Up */}
          <div className="lg:col-span-5 lg:sticky lg:top-0 space-y-2.5">
            <SingleTooth3DPreview meta={meta} record={record} tall />
            <div className="hidden lg:grid grid-cols-3 gap-2 text-center">
              <div className="glass-card rounded-xl p-2">
                <p className="text-[10px] text-slate-400">FDI / Univ</p>
                <p className="text-xs font-extrabold text-white">
                  #{meta.fdi} / #{meta.universal}
                </p>
              </div>
              <div className="glass-card rounded-xl p-2">
                <p className="text-[10px] text-slate-400">Clinical Logs</p>
                <p className="text-xs font-extrabold text-sky-300">{record.logs.length}</p>
              </div>
              <div className="glass-card rounded-xl p-2">
                <p className="text-[10px] text-slate-400">B/A Photos</p>
                <p className="text-xs font-extrabold text-emerald-300">{toothPhotos.length}</p>
              </div>
            </div>
          </div>

          {/* Desktop Right Column: Clinical Work */}
          <div className="lg:col-span-7 mt-3 lg:mt-0">
            {/* Quick 1-Tap 3D Status Switcher */}
            <div className="mb-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Instant 3D Tooth Status
          </p>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {ALL_STATUSES.map((st) => {
              const cfg = STATUS_CONFIG[st];
              const active = record.status === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateToothStatus(patient.id, selectedToothFdi, st)}
                  className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition active:scale-95 ${
                    active
                      ? `${cfg.badgeBg} ${cfg.badgeText} ${cfg.border} ring-1 ring-amber-400/50`
                      : 'bg-slate-800/70 text-slate-300 border-slate-700/70'
                  }`}
                >
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="grid grid-cols-5 gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 mb-3">
          {[
            { id: 'history', label: 'History', icon: History },
            { id: 'photos', label: `B/A (${toothPhotos.length})`, icon: Camera },
            { id: 'symptom', label: 'Symptom', icon: Activity },
            { id: 'diagnosis', label: 'Diag', icon: Stethoscope },
            { id: 'treatment', label: 'Treat', icon: Wrench },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as typeof tab)}
                className={`flex flex-col items-center justify-center py-1.5 rounded-lg text-[10px] font-semibold transition ${
                  active
                    ? 'bg-amber-500 text-slate-950 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5 mb-0.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {tab === 'photos' && (
          <div className="space-y-3">
            <input
              type="text"
              value={photoCaption}
              onChange={(e) => setPhotoCaption(e.target.value)}
              placeholder={`Clinical note for Tooth #${displayNum} photo...`}
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500"
            />

            {/* Side-by-Side Before & After Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              {(['Before', 'After'] as const).map((phase) => {
                const ph = phase === 'Before' ? beforePhoto : afterPhoto;
                return (
                  <div
                    key={phase}
                    className={`rounded-2xl border overflow-hidden flex flex-col ${
                      ph
                        ? 'bg-slate-900 border-emerald-500/40'
                        : 'bg-slate-900/60 border-slate-800'
                    }`}
                  >
                    <div className="px-2.5 py-1.5 bg-slate-950/90 flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold uppercase ${
                          phase === 'Before' ? 'text-rose-300' : 'text-emerald-300'
                        }`}
                      >
                        {phase} Tx
                      </span>
                      {ph && (
                        <span className="text-[9px] font-mono text-slate-500">
                          {ph.timestamp.split(' ')[0]}
                        </span>
                      )}
                    </div>

                    {ph ? (
                      <button
                        type="button"
                        onClick={() => setZoomPhoto(ph)}
                        className="h-28 w-full bg-slate-950 block"
                      >
                        <img
                          src={ph.imageDataUrl}
                          alt={`${phase} Tooth #${displayNum}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => triggerPhotoCapture(phase)}
                        className="h-28 w-full flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:text-amber-300 active:scale-95 transition"
                      >
                        <Camera className="w-6 h-6" />
                        <span className="text-[10px] font-semibold">Click {phase} Photo</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => triggerPhotoCapture(phase)}
                      className="py-1.5 bg-slate-800/90 text-[10px] font-bold text-amber-300 border-t border-slate-800 active:scale-95"
                    >
                      {ph ? `Retake ${phase}` : `Capture ${phase}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'history' && (
          <div className="space-y-2.5">
            {record.logs.length === 0 ? (
              <div className="text-center py-6 bg-slate-900/50 rounded-2xl border border-slate-800/80">
                <ClipboardList className="w-7 h-7 text-slate-600 mx-auto mb-1.5" />
                <p className="text-xs font-medium text-slate-300">
                  No clinical logs on #{displayNum}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Use B/A Photos, Symptom, Diag, or Treat tabs to record.
                </p>
              </div>
            ) : (
              record.logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-2xl bg-slate-900/80 border border-slate-800/90 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                        log.kind === 'symptom'
                          ? 'bg-rose-500/20 text-rose-300'
                          : log.kind === 'diagnosis'
                          ? 'bg-amber-500/20 text-amber-300'
                          : log.kind === 'treatment'
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {log.kind}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-mono text-slate-400">{log.timestamp}</span>
                      <button
                        type="button"
                        onClick={() => {
                          if (editingLogId === log.id) {
                            setEditingLogId(null);
                          } else {
                            setEditingLogId(log.id);
                            setEditLogTitle(log.title);
                            setEditLogDetails(log.details);
                            setEditLogCode(log.code ?? '');
                          }
                        }}
                        className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-200 inline-flex items-center gap-1"
                        title="Edit 3D tooth log"
                      >
                        <Edit3 className="w-2.5 h-2.5" />
                        <span>{editingLogId === log.id ? 'Cancel' : 'Edit'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteToothLog(patient.id, selectedToothFdi, log.id)}
                        className="p-1 rounded bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
                        title="Delete 3D tooth log"
                      >
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                  {editingLogId === log.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!editLogTitle.trim()) return;
                        updateToothLog(patient.id, selectedToothFdi, log.id, {
                          title: editLogTitle.trim(),
                          details: editLogDetails.trim(),
                          code: editLogCode.trim() || undefined,
                        });
                        setEditingLogId(null);
                      }}
                      className="space-y-1.5 pt-1"
                    >
                      <input
                        type="text"
                        required
                        value={editLogTitle}
                        onChange={(e) => setEditLogTitle(e.target.value)}
                        placeholder="Title"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100"
                      />
                      <textarea
                        rows={2}
                        value={editLogDetails}
                        onChange={(e) => setEditLogDetails(e.target.value)}
                        placeholder="Details"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-100"
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={editLogCode}
                          onChange={(e) => setEditLogCode(e.target.value)}
                          placeholder="ICD/ADA code"
                          className="flex-1 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-100"
                        />
                        <button
                          type="submit"
                          className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" /> Save
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <p className="text-xs font-bold text-slate-100">{log.title}</p>
                      <p className="text-[11px] text-slate-300 leading-relaxed">{log.details}</p>
                    </>
                  )}

                  {/* Standard Clinical Metadata Pills */}
                  <div className="flex flex-wrap gap-1 pt-0.5">
                    {log.surfaces && log.surfaces.length > 0 && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[9px] font-mono text-amber-300">
                        Surfaces: {log.surfaces.join('')}
                      </span>
                    )}
                    {log.vitality && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[9px] text-sky-300">
                        {log.vitality}
                      </span>
                    )}
                    {log.anesthesia && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[9px] text-emerald-300">
                        LA: {log.anesthesia}
                      </span>
                    )}
                    {log.isolation && (
                      <span className="px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[9px] text-slate-300">
                        {log.isolation}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                    <span>{log.clinician}</span>
                    {log.severity !== undefined && (
                      <span className="text-rose-300 font-semibold">VAS: {log.severity}/10</span>
                    )}
                    {log.code && <span className="font-mono text-amber-300">{log.code}</span>}
                    {log.material && <span className="text-blue-300">{log.material}</span>}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'symptom' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {['Cold Sensitivity', 'Spontaneous Pain', 'Biting Pain', 'Gingival Swelling'].map(
                (chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setTitle(chip)}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] text-slate-200 border border-slate-700 active:scale-95"
                  >
                    + {chip}
                  </button>
                )
              )}
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-medium">Pain Scale (VAS)</span>
                <span className="font-bold text-rose-400">{painScale} / 10</span>
              </div>
              <input
                type="range"
                min={0}
                max={10}
                value={painScale}
                onChange={(e) => setPainScale(Number(e.target.value))}
                className="w-full accent-rose-500"
              />
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Chief complaint / primary symptom"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
            <textarea
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Onset, duration, thermal/percussion triggers..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={() => handleSaveLog('symptom')}
              className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-98 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              Log Symptom
            </button>
          </div>
        )}

        {tab === 'diagnosis' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_DIAGNOSES.map((d) => (
                <button
                  key={d.code}
                  type="button"
                  onClick={() => {
                    setTitle(`${d.label} (${d.code})`);
                    setCode(d.code);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] text-amber-200 border border-slate-700 active:scale-95"
                >
                  {d.code} • {d.label}
                </button>
              ))}
            </div>

            {/* Involved Surfaces Selector */}
            <div>
              <span className="text-[10px] font-semibold text-slate-400 block mb-1">
                Involved Surfaces (M / O / D / B / L)
              </span>
              <div className="flex gap-1.5">
                {SURFACES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSurface(s)}
                    className={`w-9 h-8 rounded-lg text-xs font-mono font-bold border transition ${
                      selectedSurfaces.includes(s)
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : 'bg-slate-900 text-slate-400 border-slate-700'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <select
                value={vitality}
                onChange={(e) => setVitality(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
              >
                <option value="Vital (Normal)">Vital (Normal)</option>
                <option value="Vital (Reversible Pulpitis)">Reversible Pulpitis</option>
                <option value="Irreversible Pulpitis">Irreversible Pulpitis</option>
                <option value="Non-Vital / Necrotic">Non-Vital / Necrotic</option>
                <option value="Previously Treated (RCT)">Previously Treated</option>
              </select>
              <select
                value={percussion}
                onChange={(e) => setPercussion(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
              >
                <option value="Negative (-)">Percussion (-)</option>
                <option value="Tender (+)">Percussion (+)</option>
                <option value="Severely Tender (++)">Percussion (++)</option>
              </select>
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Diagnosis title (ICD-10)"
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
            <textarea
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Clinical & radiographic findings..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={() => handleSaveLog('diagnosis')}
              className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-98 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              Save Standard Diagnosis
            </button>
          </div>
        )}

        {tab === 'treatment' && (
          <div className="space-y-2.5">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_TREATMENTS.map((t) => (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => {
                    setTitle(t.label);
                    setMaterial(t.material);
                    setTargetStatus(t.status);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 text-[11px] text-emerald-200 border border-slate-700 active:scale-95"
                >
                  + {t.label}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Treatment / Operative procedure performed"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={anesthesia}
                onChange={(e) => setAnesthesia(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
              >
                <option value="2% Lidocaine 1:100k">LA: Lidocaine 2%</option>
                <option value="4% Articaine 1:100k">LA: Articaine 4%</option>
                <option value="Topical Only">Topical Only</option>
                <option value="None">No Anesthesia</option>
              </select>
              <select
                value={isolation}
                onChange={(e) => setIsolation(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
              >
                <option value="Rubber Dam">Rubber Dam</option>
                <option value="OptraDam / Retractor">OptraDam</option>
                <option value="Cotton Roll + Suction">Cotton Roll</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Material / Vita Shade"
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
              <select
                value={officer}
                onChange={(e) => setOfficer(e.target.value)}
                className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
              >
                {RBA_OFFICERS.map((off) => (
                  <option key={off} value={off}>
                    {off.split(' (')[0]}
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={postOp}
              onChange={(e) => setPostOp(e.target.value)}
              placeholder="Post-Op Instructions..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
            />
            <textarea
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Operative steps, occlusion check, polishing..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
            />
            <button
              type="button"
              onClick={() => handleSaveLog('treatment')}
              className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-98 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              Record Operative Treatment & Update 3D
            </button>
          </div>
        )}
          </div>
        </div>
      </BottomSheet>

      {/* Fullscreen Before/After Photo Modal */}
      {zoomPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex flex-col items-center justify-center p-4 gap-3"
          onClick={() => setZoomPhoto(null)}
        >
          <img
            src={zoomPhoto.imageDataUrl}
            alt={zoomPhoto.caption}
            className="max-w-full max-h-[75dvh] rounded-2xl border border-slate-700"
          />
          <div
            className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-xl p-3 flex items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <p className="text-xs font-bold text-amber-300">
                Tooth #{zoomPhoto.toothFdi} • {zoomPhoto.phase} Tx
              </p>
              <p className="text-[10px] text-slate-400">
                {zoomPhoto.caption} • {zoomPhoto.timestamp}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                deleteToothPhoto(patient.id, zoomPhoto.toothFdi, zoomPhoto.id);
                setZoomPhoto(null);
              }}
              className="p-2 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};
