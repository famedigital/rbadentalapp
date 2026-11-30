import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';

export interface StickerData {
  dispatchNo: string;
  regNo: string;
  cid: string;
  patientName: string;
  medication: string;
  dosage: string;
  duration: string;
  batchNo: string;
  expiry: string;
  prescriber: string;
  pharmacist: string;
  timestamp: string;
  defaultMeal: 'After Meal' | 'Before Meal' | 'With Food' | 'Anytime';
}

interface TvsStickerSheetProps {
  open: boolean;
  onClose: () => void;
  data: StickerData | null;
}

export const TvsStickerSheet: React.FC<TvsStickerSheetProps> = ({ open, onClose, data }) => {
  const [labelSize, setLabelSize] = useState<'50x30' | '58x40' | '80x50'>('58x40');
  const [times, setTimes] = useState<string[]>(['Morning', 'Afternoon', 'Night']);
  const [meal, setMeal] = useState<'After Meal' | 'Before Meal' | 'With Food' | 'Anytime'>(
    data?.defaultMeal ?? 'After Meal'
  );

  if (!open || !data) return null;

  const toggleTime = (t: string) => {
    setTimes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  const widthClass =
    labelSize === '50x30'
      ? 'max-w-[240px]'
      : labelSize === '58x40'
      ? 'max-w-[280px]'
      : 'max-w-[360px]';

  const stickerPaper = (
    <div
      className={`w-full ${widthClass} bg-white text-black p-3 rounded border-2 border-black font-sans space-y-1.5 text-[10px] leading-tight`}
    >
      <div className="flex items-center justify-between border-b border-black pb-1">
        <span className="font-black text-[10px] tracking-tight">RBA DENTAL PHARMACY</span>
        <span className="font-mono font-bold text-[9px]">{data.dispatchNo}</span>
      </div>

      <div className="flex items-center justify-between text-[9px] font-mono">
        <span>Reg: {data.regNo}</span>
        <span>{data.timestamp}</span>
      </div>

      <div className="font-bold text-[10px] truncate border-b border-dashed border-black pb-1">
        Pt: {data.patientName} (CID {data.cid.slice(-5)})
      </div>

      <div className="pt-0.5">
        <p className="font-black text-xs uppercase">{data.medication}</p>
        <p className="font-semibold text-[10px]">
          Dose: {data.dosage} • {data.duration}
        </p>
      </div>

      <div className="border-2 border-black rounded p-1.5 text-center space-y-0.5">
        <p className="font-black text-[11px] uppercase tracking-wide">{meal}</p>
        <p className="font-bold text-[10px]">
          {times.length > 0 ? times.join('  •  ') : 'As Directed'}
        </p>
      </div>

      <div className="flex items-center justify-between text-[8px] font-mono pt-0.5">
        <span>Batch: {data.batchNo}</span>
        <span className="font-bold">EXP: {data.expiry}</span>
      </div>
      <div className="flex items-center justify-between text-[8px] border-t border-black pt-0.5">
        <span>Rx: {data.prescriber.split(' (')[0]}</span>
        <span>Disp: {data.pharmacist}</span>
      </div>
    </div>
  );

  return createPortal(
    <>
      <div
        className="fixed inset-0 z-[90] modal-backdrop flex items-center justify-center p-3 overflow-y-auto"
        onClick={onClose}
      >
      <div
        className="w-full max-w-lg modal-surface rounded-3xl overflow-hidden flex flex-col max-h-[90dvh] animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 w-full bg-gradient-to-r from-sky-400 via-indigo-500 to-emerald-400 shrink-0" />
        {/* Header */}
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold gemini-text">TVS Thermal Medicine Sticker</h2>
            <p className="text-[11px] text-slate-400">
              {data.dispatchNo} • Reg: {data.regNo}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-xl gemini-gold-btn font-bold text-xs flex items-center gap-1.5 active:scale-95"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Sticker
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Sticker"
              className="p-1.5 rounded-full bg-white/10 text-slate-300 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sticker Customization Controls */}
        <div className="p-4 space-y-3 overflow-y-auto">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase text-slate-400">
              TVS Sticker Size:
            </span>
            <div className="flex gap-1">
              {[
                { id: '50x30', label: '50×30 mm' },
                { id: '58x40', label: '58×40 mm' },
                { id: '80x50', label: '80×50 mm' },
              ].map((sz) => (
                <button
                  key={sz.id}
                  type="button"
                  onClick={() => setLabelSize(sz.id as typeof labelSize)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border ${
                    labelSize === sz.id
                      ? 'gemini-btn border-transparent'
                      : 'glass-card text-slate-300 border-white/10'
                  }`}
                >
                  {sz.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                Time of Eating
              </span>
              <div className="flex flex-wrap gap-1">
                {['Morning', 'Afternoon', 'Night', 'Bedtime'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTime(t)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                      times.includes(t)
                        ? 'gemini-btn border-transparent'
                        : 'bg-white/5 text-slate-400 border-white/10'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                Meal Instruction
              </span>
              <select
                value={meal}
                onChange={(e) => setMeal(e.target.value as typeof meal)}
                className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs font-bold text-slate-100"
              >
                <option value="After Meal">AFTER MEAL</option>
                <option value="Before Meal">BEFORE MEAL</option>
                <option value="With Food">WITH FOOD</option>
                <option value="Anytime">ANYTIME</option>
              </select>
            </div>
          </div>

          {/* High-Contrast B&W Thermal Sticker Preview */}
          <div className="py-3 flex justify-center bg-slate-950/60 rounded-2xl border border-white/10">
            {stickerPaper}
          </div>
        </div>
      </div>

      </div>
      <div className="print-only-root">{stickerPaper}</div>
    </>,
    document.body
  );
};
