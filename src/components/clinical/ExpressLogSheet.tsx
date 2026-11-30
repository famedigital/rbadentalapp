import { useState } from 'react';
import { useHospitalStore } from '../../store/useHospitalStore';

export function ExpressLogSheet() {
  const open = useHospitalStore((s) => s.expressLogOpen);
  const close = useHospitalStore((s) => s.closeExpressLog);
  const patientId = useHospitalStore((s) => s.activePatientId);
  const add = useHospitalStore((s) => s.addExpressLog);
  const [title, setTitle] = useState('Clinical finding');
  const [detail, setDetail] = useState('');
  const [kind, setKind] = useState<'dx' | 'tx' | 'rx' | 'visit'>('dx');

  const templates = [
    { kind: 'dx' as const, title: 'Irreversible pulpitis', detail: 'Cold lingering +, percussion +' },
    { kind: 'tx' as const, title: 'RCT started', detail: 'Access + WL; Ca(OH)2 interim' },
    { kind: 'rx' as const, title: 'Amoxicillin 500mg', detail: 'TDS × 5 days; allergy check done' },
    { kind: 'visit' as const, title: 'Review', detail: 'Asymptomatic; continue plan' },
  ];

  if (!open || !patientId) return null;

  return (
    <div className="fixed inset-0 z-50 modal-backdrop flex items-end sm:items-center justify-center p-4">
      <div className="modal-surface rounded-3xl w-full max-w-md p-5">
        <h2 className="text-xl font-extrabold gemini-text">Express log</h2>
        <p className="text-xs text-slate-400 mt-1">Save in one gesture — ≤2 taps from board.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {templates.map((t) => (
            <button
              key={t.title}
              type="button"
              className="text-[11px] font-bold px-2.5 py-1 rounded-lg glass-card border border-white/15 text-slate-200 hover:border-sky-400/50 cursor-pointer"
              onClick={() => {
                setKind(t.kind);
                setTitle(t.title);
                setDetail(t.detail);
              }}
            >
              {t.title}
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          {(['dx', 'tx', 'rx', 'visit'] as const).map((k) => (
            <button
              key={k}
              type="button"
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${
                kind === k ? 'bg-[var(--hm-pine)] text-white' : 'bg-[var(--hm-mist)]'
              }`}
              onClick={() => setKind(k)}
            >
              {k}
            </button>
          ))}
        </div>
        <input className="hm-input mt-3" value={title} onChange={(e) => setTitle(e.target.value)} />
        <textarea
          className="hm-input mt-2 min-h-24"
          value={detail}
          onChange={(e) => setDetail(e.target.value)}
          placeholder="Details"
        />
        <div className="mt-4 flex gap-2">
          <button type="button" className="hm-btn-ghost flex-1" onClick={close}>
            Cancel
          </button>
          <button
            type="button"
            className="hm-btn flex-1"
            onClick={() => add(patientId, title, detail || 'Logged', kind)}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
