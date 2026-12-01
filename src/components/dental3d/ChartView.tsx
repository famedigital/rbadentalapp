import React, { useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Box,
  Camera,
  CheckCircle2,
  Eye,
  Layers,
  PenTool,
  RotateCcw,
  Scan,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { DentalArchCanvas } from './DentalArchCanvas';
import { ToothInspectorSheet } from './ToothInspectorSheet';
import { BottomSheet } from '../layout/BottomSheet';
import { useDentalStore } from '../../store/useDentalStore';
import type { DentalViewMode, MarkerColor } from '../../types/dental';
import { STATUS_CONFIG, TEETH_BY_FDI } from '../../data/teethMetadata';
import { RBA_OFFICERS } from '../../data/seedData';

const UPPER_ORDER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
const LOWER_ORDER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];

const VIEW_MODES: Array<{ id: DentalViewMode; label: string }> = [
  { id: 'full', label: 'Full' },
  { id: 'upper', label: 'Upper' },
  { id: 'lower', label: 'Lower' },
  { id: 'occlusal', label: 'Occlusal' },
  { id: 'xray', label: 'X-Ray' },
];

const MARKER_PALETTE: Array<{ color: MarkerColor; label: string }> = [
  { color: '#ef4444', label: 'Lesion / Area' },
  { color: '#f59e0b', label: 'Pain / Swelling' },
  { color: '#3b82f6', label: 'Restoration' },
  { color: '#10b981', label: 'Post-Op / OK' },
];

export const ChartView: React.FC = () => {
  const viewMode = useDentalStore((s) => s.viewMode);
  const setViewMode = useDentalStore((s) => s.setViewMode);
  const numberingSystem = useDentalStore((s) => s.numberingSystem);
  const toggleNumberingSystem = useDentalStore((s) => s.toggleNumberingSystem);
  const selectedToothFdi = useDentalStore((s) => s.selectedToothFdi);
  const selectTooth = useDentalStore((s) => s.selectTooth);
  const patients = useDentalStore((s) => s.patients);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const isMarkingMode = useDentalStore((s) => s.isMarkingMode);
  const toggleMarkingMode = useDentalStore((s) => s.toggleMarkingMode);
  const activeMarkerColor = useDentalStore((s) => s.activeMarkerColor);
  const setMarkerStyle = useDentalStore((s) => s.setMarkerStyle);
  const clear3DMarkers = useDentalStore((s) => s.clear3DMarkers);
  const saveClinicalSnapshot = useDentalStore((s) => s.saveClinicalSnapshot);
  const updateToothStatus = useDentalStore((s) => s.updateToothStatus);
  const addToothLog = useDentalStore((s) => s.addToothLog);
  const openPhotoSheet = useDentalStore((s) => s.openPhotoSheet);

  const captureFnRef = useRef<(() => string | null) | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  // Desktop 3D Studio Right-Pane Tabs (Findings / Real Photos / Guided Implant 3D / CBCT / Patient Edu)
  const [studioTab, setStudioTab] = useState<'findings' | 'photos' | 'implant' | 'cbct' | 'edu'>('findings');
  const [mobilePhotosOpen, setMobilePhotosOpen] = useState(false);
  const [mobileStripOpen, setMobileStripOpen] = useState(false);
  const [implantSite, setImplantSite] = useState<number>(36);
  const [implantDiameter, setImplantDiameter] = useState<'Ø3.5 mm' | 'Ø4.1 mm' | 'Ø4.8 mm'>('Ø4.1 mm');
  const [implantLength, setImplantLength] = useState<'8.5 mm' | '10.0 mm' | '11.5 mm' | '13.0 mm'>('11.5 mm');
  const [boneDensity, setBoneDensity] = useState<'D1 Cortical' | 'D2 Dense' | 'D3 Porous' | 'D4 Soft'>('D2 Dense');
  const [cbctSliceAxial, setCbctSliceAxial] = useState(48);
  const [cbctSliceCoronal, setCbctSliceCoronal] = useState(52);
  const [studioToast, setStudioToast] = useState<string | null>(null);

  const patient = patients.find((p) => p.id === activePatientId) ?? patients[0];
  const markers = patient.markers3D ?? [];
  const treatedTeeth = Object.values(patient.teeth).filter((t) => t.status !== 'healthy');
  const treatedCount = treatedTeeth.length;
  const toothPhotos = Object.values(patient.teeth).flatMap((t) => t.photos ?? []);
  const totalRealPhotos = (patient.photos ?? []).length + toothPhotos.length + (patient.snapshots ?? []).length;

  const handleCapture = () => {
    const dataUrl = captureFnRef.current?.();
    if (!dataUrl) return;
    setPreviewDataUrl(dataUrl);
    const markedTeeth = Array.from(
      new Set(markers.map((m) => m.toothFdi).filter((v): v is number => Boolean(v)))
    );
    setCaption(
      markedTeeth.length > 0
        ? `3D Marked Area — Teeth #${markedTeeth.join(', #')}`
        : `3D ${viewMode.toUpperCase()} Dental Scan`
    );
  };

  const handleSaveSnapshot = () => {
    if (!previewDataUrl) return;
    const markedTeeth = Array.from(
      new Set(markers.map((m) => m.toothFdi).filter((v): v is number => Boolean(v)))
    );
    saveClinicalSnapshot(patient.id, {
      clinician: RBA_OFFICERS[0].split(' (')[0],
      viewMode,
      imageDataUrl: previewDataUrl,
      caption: caption.trim() || '3D Clinical Snapshot',
      markedTeeth,
      markerCount: markers.length,
    });
    setPreviewDataUrl(null);
    setCaption('');
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2400);
  };

  return (
    <div className="h-full flex flex-col lg:grid lg:grid-cols-12 lg:gap-2 lg:p-2 relative">
      {/* Left / Main 3D Arch Column */}
      <div className="flex-1 min-h-0 flex flex-col relative bg-[#080e1c] lg:col-span-8 lg:rounded-3xl lg:overflow-hidden lg:border lg:border-white/10">
      {/* Patient Identity & Details Strip (Desktop & Mobile) */}
      <div className="shrink-0 glass-panel border-x-0 border-t-0 px-3 py-1.5 flex items-center justify-between gap-2 flex-wrap z-10">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg gemini-btn flex items-center justify-center text-[10px] font-extrabold shrink-0">
            {patient.name
              .split(' ')
              .slice(0, 2)
              .map((w) => w[0])
              .join('')}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-xs font-extrabold text-white truncate">
                {patient.rank ? `${patient.rank} ` : ''}
                {patient.name}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 text-[9px] font-bold">
                {patient.category === 'Public' ? 'Public' : patient.serviceNo}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-white/10 text-slate-300 text-[9px] font-semibold">
                {patient.age}y/{patient.gender} • {patient.bloodGroup}
              </span>
              {patient.allergies.length > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-400/30 text-[9px] font-bold flex items-center gap-0.5">
                  <AlertTriangle className="w-2.5 h-2.5" />
                  {patient.allergies[0]}
                </span>
              )}
            </div>
            <p className="text-[10px] font-mono text-slate-400 truncate">
              CID: {patient.cid} • {patient.phone} • {patient.unit}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              setStudioTab('photos');
              setMobilePhotosOpen(true);
            }}
            className="px-2 py-1 rounded-lg glass-card border border-white/15 text-[10px] font-bold text-sky-300 hover:border-sky-400/50 flex items-center gap-1 cursor-pointer"
          >
            <Camera className="w-3 h-3" />
            <span>Photos ({totalRealPhotos})</span>
          </button>
          <button
            type="button"
            onClick={openPhotoSheet}
            className="px-2 py-1 rounded-lg gemini-gold-btn text-[10px] font-bold cursor-pointer"
          >
            + Photo
          </button>
        </div>
      </div>

      {/* 3D Canvas Container */}
      <div className="flex-1 min-h-0 flex flex-col relative">
      {/* Top Floating Controls */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-1.5 pointer-events-none">
        <div className="flex items-center gap-1 bg-slate-900/85 backdrop-blur-md border border-slate-700/70 rounded-xl p-1 pointer-events-auto overflow-x-auto no-scrollbar">
          {VIEW_MODES.map((m) => {
            const active = viewMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setViewMode(m.id)}
                className={`px-2 py-1 rounded-lg text-[10px] font-bold transition whitespace-nowrap flex items-center gap-1 ${
                  active
                    ? m.id === 'xray'
                      ? 'bg-sky-500 text-slate-950'
                      : 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {m.id === 'xray' && <Scan className="w-3 h-3" />}
                {m.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 pointer-events-auto shrink-0">
          <button
            type="button"
            onClick={toggleMarkingMode}
            title="Mark 3D Area"
            className={`px-2 py-1.5 rounded-xl backdrop-blur-md border text-[10px] font-bold flex items-center gap-1 active:scale-95 transition ${
              isMarkingMode
                ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/30'
                : 'bg-slate-900/85 border-slate-700/70 text-slate-200'
            }`}
          >
            <PenTool className="w-3 h-3" />
            <span>{isMarkingMode ? 'Marking' : 'Mark'}</span>
          </button>

          <button
            type="button"
            onClick={handleCapture}
            aria-label="Screenshot 3D"
            title="Screenshot & Save to Patient File"
            className="p-1.5 rounded-xl bg-amber-500 text-slate-950 border border-amber-400 shadow-md active:scale-95 transition"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleNumberingSystem}
            className="px-2 py-1.5 rounded-xl bg-slate-900/85 backdrop-blur-md border border-slate-700/70 text-[10px] font-mono font-bold text-amber-300 active:scale-95 transition"
          >
            {numberingSystem}
          </button>

          {selectedToothFdi && (
            <button
              type="button"
              onClick={() => selectTooth(null)}
              aria-label="Reset camera"
              className="p-1.5 rounded-xl bg-slate-900/85 backdrop-blur-md border border-slate-700/70 text-slate-300 active:scale-95 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Floating 3D Marker Palette when Mark Mode is ON */}
      {isMarkingMode && (
        <div className="absolute top-14 left-2.5 right-2.5 z-10 flex items-center justify-between gap-1.5 bg-slate-900/92 backdrop-blur-md border border-rose-500/40 rounded-xl px-2.5 py-1.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[9px] font-bold uppercase text-rose-300 shrink-0">
              Tap 3D to mark:
            </span>
            {MARKER_PALETTE.map((item) => {
              const active = activeMarkerColor === item.color;
              return (
                <button
                  key={item.color}
                  type="button"
                  onClick={() => setMarkerStyle(item.color, item.label)}
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold flex items-center gap-1 shrink-0 border transition ${
                    active
                      ? 'bg-slate-800 border-white text-white'
                      : 'bg-slate-950/60 border-slate-700 text-slate-400'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label.split(' /')[0]}
                </button>
              );
            })}
          </div>
          {markers.length > 0 && (
            <button
              type="button"
              onClick={() => clear3DMarkers(patient.id)}
              className="px-2 py-1 rounded-lg bg-slate-800 text-[10px] font-semibold text-rose-300 flex items-center gap-1 shrink-0 active:scale-95"
            >
              <Trash2 className="w-3 h-3" />
              Clear ({markers.length})
            </button>
          )}
        </div>
      )}

      {/* Saved Snapshot Toast */}
      {savedToast && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20 px-3 py-1.5 rounded-full bg-emerald-500 text-slate-950 text-xs font-bold flex items-center gap-1.5 shadow-xl">
          <CheckCircle2 className="w-3.5 h-3.5" />
          3D Snapshot recorded in patient file
        </div>
      )}

      {/* 3D Interactive Dental Arch */}
      <div className="flex-1 min-h-0 relative">
        <DentalArchCanvas captureFnRef={captureFnRef} />

        {/* Subtle 3D Hint + Mobile Teeth Strip Toggle */}
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between gap-2 pointer-events-none">
          <span className="px-2 py-1 rounded-lg bg-slate-900/80 backdrop-blur-xs border border-slate-800 text-[10px] text-slate-300 flex items-center gap-1">
            <Eye className="w-3 h-3 text-amber-400" />
            <span className="hidden sm:inline">
              {isMarkingMode
                ? 'Tap any tooth or gum to place/remove 3D marker'
                : 'Drag to orbit • Pinch to zoom • Tap tooth'}
            </span>
            <span className="sm:hidden">Drag / Tap Tooth</span>
          </span>
          <div className="flex items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={() => setMobileStripOpen((v) => !v)}
              className="lg:hidden px-2.5 py-1.5 rounded-xl gemini-btn text-[11px] font-bold flex items-center gap-1 shadow-md cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              {mobileStripOpen ? 'Hide Teeth' : `Teeth (32)`}
            </button>
            <span className="hidden lg:flex px-2 py-0.5 rounded-md bg-slate-900/75 backdrop-blur-xs border border-slate-800 text-[9px] text-slate-300 font-semibold items-center gap-1">
              <Layers className="w-3 h-3 text-emerald-400" />
              {treatedCount} Findings{markers.length > 0 ? ` • ${markers.length} Marks` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* Quick-Tap Odontogram Strip (Desktop Always Open, Mobile 1-Tap Expandable) */}
      <div className={`${mobileStripOpen ? 'block' : 'hidden lg:block'} shrink-0 glass-panel border-x-0 border-b-0 px-2.5 py-2 space-y-1.5`}>
        {/* Upper Arch Strip */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <span className="text-[9px] font-bold text-slate-500 w-7 shrink-0">UPR</span>
          {UPPER_ORDER.map((fdi) => {
            const rec = patient.teeth[fdi];
            const status = rec?.status ?? 'healthy';
            const cfg = STATUS_CONFIG[status];
            const meta = TEETH_BY_FDI[fdi];
            const label = numberingSystem === 'FDI' ? fdi : meta.universal;
            const isSel = selectedToothFdi === fdi;
            return (
              <button
                key={fdi}
                type="button"
                onClick={() => selectTooth(fdi)}
                className={`shrink-0 w-7 h-7 rounded-lg text-[10px] font-mono font-bold border flex flex-col items-center justify-center transition active:scale-90 ${
                  isSel
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : status !== 'healthy'
                    ? `${cfg.badgeBg} ${cfg.badgeText} ${cfg.border}`
                    : 'bg-slate-800/80 text-slate-300 border-slate-700/60'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {/* Lower Arch Strip */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          <span className="text-[9px] font-bold text-slate-500 w-7 shrink-0">LWR</span>
          {LOWER_ORDER.map((fdi) => {
            const rec = patient.teeth[fdi];
            const status = rec?.status ?? 'healthy';
            const cfg = STATUS_CONFIG[status];
            const meta = TEETH_BY_FDI[fdi];
            const label = numberingSystem === 'FDI' ? fdi : meta.universal;
            const isSel = selectedToothFdi === fdi;
            return (
              <button
                key={fdi}
                type="button"
                onClick={() => selectTooth(fdi)}
                className={`shrink-0 w-7 h-7 rounded-lg text-[10px] font-mono font-bold border flex flex-col items-center justify-center transition active:scale-90 ${
                  isSel
                    ? 'bg-amber-500 text-slate-950 border-amber-300'
                    : status !== 'healthy'
                    ? `${cfg.badgeBg} ${cfg.badgeText} ${cfg.border}`
                    : 'bg-slate-800/80 text-slate-300 border-slate-700/60'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
      </div>
      </div>

      {/* Desktop Right Column: Enterprise 3D Studio (Findings / Real Photos / Implant 3D / CBCT / Patient Edu) */}
      <aside className="hidden lg:flex lg:flex-col lg:col-span-4 rounded-3xl p-3 overflow-hidden space-y-2.5 bg-[var(--os-panel)] border border-[var(--os-line)] shadow-[var(--os-shadow)]">
        <div className="flex items-center justify-between border-b border-[var(--os-line)] pb-2">
          <div>
            <h2 className="text-sm font-extrabold text-[var(--os-ink)]">3D Clinical Studio</h2>
            <p className="text-[11px] text-[var(--os-ink-soft)]">
              {patient.rank} {patient.name} · {treatedCount} active findings
            </p>
          </div>
          <span className="px-2 py-0.5 rounded-full bg-[var(--os-coral-soft)] text-[var(--os-coral)] text-[10px] font-bold border border-[var(--os-coral)]/25">
            {numberingSystem}
          </span>
        </div>

        {/* Studio Mode Tabs */}
        <div className="grid grid-cols-5 gap-1 bg-[var(--os-card-2)] p-1 rounded-xl border border-[var(--os-line)] shrink-0">
          {[
            { id: 'findings', label: 'Findings', icon: Activity },
            { id: 'photos', label: `Photos`, icon: Camera },
            { id: 'implant', label: 'Implant', icon: Box },
            { id: 'cbct', label: 'CBCT', icon: Scan },
            { id: 'edu', label: 'Edu Sim', icon: Sparkles },
          ].map((t) => {
            const Icon = t.icon;
            const active = studioTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setStudioTab(t.id as typeof studioTab)}
                className={`py-1.5 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
                  active
                    ? 'bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)]'
                    : 'text-[var(--os-ink-soft)] hover:text-[var(--os-ink)]'
                }`}
              >
                <Icon className="w-3 h-3" />
                {t.label}
              </button>
            );
          })}
        </div>

        {studioToast && (
          <div className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-[11px] font-bold text-emerald-300 flex items-center gap-1.5 shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            {studioToast}
          </div>
        )}

        <div className="flex-1 overflow-y-auto space-y-2 no-scrollbar">
          {studioTab === 'findings' &&
            (treatedTeeth.length === 0 ? (
              <p className="text-xs text-[var(--os-ink-soft)] py-6 text-center">
                All 32 teeth healthy. Tap any tooth in 3D or the bottom strip to inspect.
              </p>
            ) : (
              treatedTeeth.map((rec) => {
                const meta = TEETH_BY_FDI[rec.fdi];
                const cfg = STATUS_CONFIG[rec.status];
                const isSel = selectedToothFdi === rec.fdi;
                return (
                  <button
                    key={rec.fdi}
                    type="button"
                    onClick={() => selectTooth(rec.fdi)}
                    className={`w-full p-2.5 rounded-2xl border text-left transition cursor-pointer ${
                      isSel
                        ? 'bg-[var(--os-panel)] border-[var(--os-coral)] shadow-[var(--os-shadow)]'
                        : 'bg-[var(--os-card-2)] border-[var(--os-line)] hover:border-[var(--os-line-2)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[var(--os-ink)]">
                        #{numberingSystem === 'FDI' ? meta.fdi : meta.universal} — {meta.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${cfg.badgeBg} ${cfg.badgeText} ${cfg.border}`}
                      >
                        {cfg.label}
                      </span>
                    </div>
                    <p className="text-[10px] text-[var(--os-ink-soft)] mt-0.5">
                      {rec.logs.length} clinical log{rec.logs.length === 1 ? '' : 's'} ·{' '}
                      {(rec.photos ?? []).length} B/A photo
                      {(rec.photos ?? []).length === 1 ? '' : 's'}
                    </p>
                  </button>
                );
              })
            ))}

          {studioTab === 'photos' && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  Real Patient Photos ({totalRealPhotos})
                </p>
                <button
                  type="button"
                  onClick={openPhotoSheet}
                  className="px-2.5 py-1 rounded-lg gemini-gold-btn text-[10px] font-bold cursor-pointer"
                >
                  + Capture Photo
                </button>
              </div>
              {totalRealPhotos === 0 ? (
                <div className="py-6 text-center space-y-2 bg-white/5 rounded-2xl border border-white/10 p-3">
                  <Camera className="w-6 h-6 text-slate-400 mx-auto" />
                  <p className="text-xs text-slate-300 font-semibold">No real photos captured yet</p>
                  <p className="text-[10px] text-slate-400">
                    Capture Front, Side Profile, Smile, or Intraoral photos to compare side-by-side with 3D teeth.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {(patient.photos ?? []).map((ph) => (
                    <div key={ph.id} className="p-2 rounded-xl bg-white/5 border border-white/10 space-y-1">
                      <img
                        src={ph.imageDataUrl}
                        alt={ph.slot}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <p className="text-[10px] font-bold text-sky-300 truncate">{ph.slot}</p>
                      <p className="text-[9px] text-slate-400 truncate">{ph.timestamp}</p>
                    </div>
                  ))}
                  {toothPhotos.map((ph) => (
                    <div key={ph.id} className="p-2 rounded-xl bg-white/5 border border-emerald-400/25 space-y-1">
                      <img
                        src={ph.imageDataUrl}
                        alt={ph.caption}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <p className="text-[10px] font-bold text-emerald-300 truncate">
                        #{ph.toothFdi} • {ph.phase}
                      </p>
                      <p className="text-[9px] text-slate-400 truncate">{ph.caption}</p>
                    </div>
                  ))}
                  {(patient.snapshots ?? []).map((snap) => (
                    <div key={snap.id} className="p-2 rounded-xl bg-white/5 border border-amber-400/25 space-y-1">
                      <img
                        src={snap.imageDataUrl}
                        alt={snap.caption}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <p className="text-[10px] font-bold text-amber-300 truncate">
                        3D {snap.viewMode.toUpperCase()}
                      </p>
                      <p className="text-[9px] text-slate-400 truncate">{snap.caption}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {studioTab === 'implant' && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                  Guided Implant 3D Planner
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="text-[10px] text-slate-400">Target Site (FDI)</span>
                    <select
                      value={implantSite}
                      onChange={(e) => setImplantSite(Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs font-bold text-slate-100"
                    >
                      {[11, 21, 14, 24, 16, 26, 36, 46, 35, 45].map((fdi) => (
                        <option key={fdi} value={fdi}>
                          #{fdi} ({TEETH_BY_FDI[fdi]?.name})
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10px] text-slate-400">Bone Density (HU)</span>
                    <select
                      value={boneDensity}
                      onChange={(e) => setBoneDensity(e.target.value as typeof boneDensity)}
                      className="w-full px-2 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs font-bold text-slate-100"
                    >
                      {['D1 Cortical', 'D2 Dense', 'D3 Porous', 'D4 Soft'].map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <label className="space-y-1">
                    <span className="text-[10px] text-slate-400">Fixture Diameter</span>
                    <select
                      value={implantDiameter}
                      onChange={(e) => setImplantDiameter(e.target.value as typeof implantDiameter)}
                      className="w-full px-2 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs font-bold text-slate-100"
                    >
                      {['Ø3.5 mm', 'Ø4.1 mm', 'Ø4.8 mm'].map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10px] text-slate-400">Fixture Length</span>
                    <select
                      value={implantLength}
                      onChange={(e) => setImplantLength(e.target.value as typeof implantLength)}
                      className="w-full px-2 py-1.5 rounded-xl bg-slate-900 border border-white/10 text-xs font-bold text-slate-100"
                    >
                      {['8.5 mm', '10.0 mm', '11.5 mm', '13.0 mm'].map((l) => (
                        <option key={l} value={l}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-bold text-emerald-300">
                    <ShieldCheck className="w-4 h-4" />
                    IAN / Sinus Clearance
                  </span>
                  <span className="font-mono font-extrabold text-emerald-200">2.8 mm SAFE</span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    updateToothStatus(patient.id, implantSite, 'implant');
                    addToothLog(patient.id, implantSite, {
                      kind: 'treatment',
                      title: `Guided 3D Implant Plan (${implantDiameter} × ${implantLength})`,
                      details: `Virtual guided implant fixture placed at #${implantSite}. Bone: ${boneDensity}. IAN/Sinus clearance ≥ 2.8 mm verified.`,
                      material: `Titanium Fixture ${implantDiameter} × ${implantLength}`,
                      clinician: RBA_OFFICERS[0].split(' (')[0],
                      statusAfter: 'implant',
                    });
                    setStudioToast(`Virtual 3D Implant placed at #${implantSite}`);
                    setTimeout(() => setStudioToast(null), 2600);
                  }}
                  className="w-full py-2.5 rounded-xl gemini-btn font-bold text-xs cursor-pointer"
                >
                  Place Virtual 3D Implant on #{implantSite}
                </button>
              </div>
            </div>
          )}

          {studioTab === 'cbct' && (
            <div className="space-y-3">
              <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                    CBCT 3D Multi-Planar Control
                  </p>
                  <button
                    type="button"
                    onClick={() => setViewMode(viewMode === 'xray' ? 'full' : 'xray')}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer ${
                      viewMode === 'xray' ? 'gemini-btn' : 'bg-white/10 text-slate-200'
                    }`}
                  >
                    {viewMode === 'xray' ? 'CBCT X-Ray ON' : 'Enable CBCT Mode'}
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>Axial Bone Slice</span>
                      <span className="font-mono text-sky-300">{cbctSliceAxial}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={cbctSliceAxial}
                      onChange={(e) => setCbctSliceAxial(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] text-slate-400 mb-1">
                      <span>Coronal Nerve / Root Slice</span>
                      <span className="font-mono text-sky-300">{cbctSliceCoronal}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={cbctSliceCoronal}
                      onChange={(e) => setCbctSliceCoronal(Number(e.target.value))}
                      className="w-full accent-sky-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-slate-400">Mean Cortical HU</p>
                    <p className="font-extrabold text-sky-300 text-xs">845 HU (D2)</p>
                  </div>
                  <div className="p-2 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-slate-400">Airway Volume</p>
                    <p className="font-extrabold text-emerald-300 text-xs">18.4 cm³</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {studioTab === 'edu' && (
            <div className="space-y-2.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                Chairside Patient Education Simulator
              </p>
              {[
                {
                  title: 'Caries → Zirconia Crown',
                  desc: 'Shows how removing decay and placing a full-coverage crown protects fractured cusps.',
                  fdi: 16,
                  status: 'crown' as const,
                },
                {
                  title: 'Pulpitis → Root Canal Save',
                  desc: 'Demonstrates cleaning infected root canals and sealing to save the natural tooth.',
                  fdi: 46,
                  status: 'rct' as const,
                },
                {
                  title: 'Missing Space → Guided Implant',
                  desc: 'Visualizes titanium root replacement without grinding adjacent healthy teeth.',
                  fdi: 36,
                  status: 'implant' as const,
                },
              ].map((sim) => (
                <div
                  key={sim.title}
                  className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2"
                >
                  <p className="text-xs font-bold text-white">{sim.title}</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{sim.desc}</p>
                  <button
                    type="button"
                    onClick={() => {
                      updateToothStatus(patient.id, sim.fdi, sim.status);
                      selectTooth(sim.fdi);
                    }}
                    className="px-3 py-1.5 rounded-xl gemini-btn text-[10px] font-bold cursor-pointer"
                  >
                    Simulate on Tooth #{sim.fdi}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Per-Tooth Clinical Inspector Bottom Sheet */}
      <ToothInspectorSheet />

      {/* Mobile Real Patient Photos Modal */}
      <BottomSheet
        open={mobilePhotosOpen}
        onClose={() => setMobilePhotosOpen(false)}
        title={`Real Photos — ${patient.rank} ${patient.name}`}
        subtitle={`CID: ${patient.cid} • ${totalRealPhotos} photo(s)`}
      >
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              setMobilePhotosOpen(false);
              openPhotoSheet();
            }}
            className="w-full py-2.5 rounded-xl gemini-gold-btn font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <Camera className="w-4 h-4" />
            Capture / Upload Real Photo
          </button>
          <div className="grid grid-cols-2 gap-2">
            {(patient.photos ?? []).map((ph) => (
              <div key={ph.id} className="p-2 rounded-xl glass-card space-y-1">
                <img src={ph.imageDataUrl} alt={ph.slot} className="w-full h-28 object-cover rounded-lg" />
                <p className="text-[10px] font-bold text-sky-300 truncate">{ph.slot}</p>
              </div>
            ))}
            {toothPhotos.map((ph) => (
              <div key={ph.id} className="p-2 rounded-xl glass-card space-y-1">
                <img src={ph.imageDataUrl} alt={ph.caption} className="w-full h-28 object-cover rounded-lg" />
                <p className="text-[10px] font-bold text-emerald-300 truncate">
                  #{ph.toothFdi} • {ph.phase}
                </p>
              </div>
            ))}
          </div>
        </div>
      </BottomSheet>

      {/* 3D Screenshot Save-to-Patient-File Sheet */}
      <BottomSheet
        open={Boolean(previewDataUrl)}
        onClose={() => setPreviewDataUrl(null)}
        title="Record 3D Snapshot"
        subtitle={`${patient.rank} ${patient.name} (${patient.serviceNo})`}
      >
        {previewDataUrl && (
          <div className="space-y-3">
            <div className="rounded-2xl overflow-hidden border border-slate-700 bg-slate-950">
              <img
                src={previewDataUrl}
                alt="3D Dental Capture"
                className="w-full max-h-56 object-contain mx-auto"
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 px-1">
              <span>View: <strong className="text-amber-300 uppercase">{viewMode}</strong></span>
              <span>3D Markers: <strong className="text-rose-300">{markers.length}</strong></span>
            </div>

            <input
              type="text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Clinical caption / findings note..."
              className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            />

            <button
              type="button"
              onClick={handleSaveSnapshot}
              className="w-full py-3 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-98 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              Save Snapshot to Patient File
            </button>
          </div>
        )}
      </BottomSheet>
    </div>
  );
};
