import { useMemo, useState } from 'react';
import { Check, Plus, TriangleAlert } from 'lucide-react';
import type { DoseSlot, Patient, Prescription } from '../../types/dental';
import { useDentalStore } from '../../store/useDentalStore';
import { MultiRxComposer } from '../clinical/MultiRxComposer';
import {
  createEmptyRxDraft,
  DOSE_SLOTS,
  enrichPrescription,
  runsOutFirst,
  todayKey,
  weekAdherence,
  type RxDraftItem,
} from '../../lib/medicationRegimen';

type MedTab = 'current' | 'schedule' | 'changes';

function AdherenceRing({ pct }: { pct: number }) {
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(100, Math.max(0, pct)) / 100);
  const stroke = pct >= 85 ? 'var(--os-good)' : pct >= 60 ? 'var(--os-warn)' : 'var(--os-coral)';
  return (
    <div className="relative h-14 w-14 shrink-0">
      <svg viewBox="0 0 44 44" className="h-14 w-14 -rotate-90">
        <circle cx="22" cy="22" r={r} fill="none" stroke="var(--os-line-2)" strokeWidth="4" />
        <circle
          cx="22"
          cy="22"
          r={r}
          fill="none"
          stroke={stroke}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 480ms cubic-bezier(0.22, 1, 0.36, 1)' }}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-[11px] font-extrabold text-[var(--os-ink)]">
        {pct}%
      </span>
    </div>
  );
}

function MedCard({
  patientId,
  rx,
  onTick,
}: {
  patientId: string;
  rx: Prescription;
  onTick: (slot: DoseSlot) => void;
}) {
  const updatePrescription = useDentalStore((s) => s.updatePrescription);
  const e = enrichPrescription(rx);
  const low = (e.supplyDays ?? 99) <= 7;
  const times = e.timesPerDay ?? e.doseSlots?.length ?? 1;

  return (
    <article className="os-card-lift rounded-2xl border border-[var(--os-line)] bg-[var(--os-panel)] p-4 space-y-3 shadow-[var(--os-shadow)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <span className="inline-flex items-center rounded-full bg-[var(--os-tile-2)] px-3 py-1 text-xs font-bold text-[var(--os-ink)]">
            {e.medication.split(' ')[0]} ×{times}
          </span>
          <p className="text-2xl font-extrabold text-[var(--os-ink)] tracking-tight">{e.dosage}</p>
          <p className="text-xs text-[var(--os-ink-soft)] leading-relaxed">
            {e.purpose ?? e.instructions}
          </p>
        </div>
        <AdherenceRing pct={e.adherencePct ?? 0} />
      </div>

      <div className="grid grid-cols-4 gap-1.5">
        {DOSE_SLOTS.map((slot) => {
          const active = e.doseSlots?.includes(slot.id);
          const key = todayKey(slot.id);
          const taken = e.takenKeys?.includes(key);
          return (
            <button
              key={slot.id}
              type="button"
              disabled={!active || e.status === 'stopped'}
              onClick={() => active && onTick(slot.id)}
              className={`rounded-2xl px-1.5 py-2 text-center transition border ${
                !active
                  ? 'opacity-25 border-transparent bg-transparent'
                  : taken
                    ? 'bg-[var(--os-lime)] border-[var(--os-lime)] text-[var(--os-ink)]'
                    : 'bg-[var(--os-card-2)] border-[var(--os-line)] text-[var(--os-ink-2)] hover:border-[var(--os-line-2)]'
              } disabled:cursor-default`}
            >
              <p className="text-[10px] font-bold">{slot.label}</p>
              <p className="text-[10px] font-mono opacity-80">
                {e.slotTimes?.[slot.id] ?? slot.defaultTime}
              </p>
              {taken && <Check className="w-3 h-3 mx-auto mt-0.5" />}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-2 pt-1 border-t border-[var(--os-line)]">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[var(--os-ink-soft)] font-bold">
            Supply
          </p>
          <p
            className={`text-lg font-extrabold ${low ? 'text-[var(--os-coral)]' : 'text-[var(--os-ink)]'}`}
          >
            {e.supplyDays ?? 0} days
          </p>
          <p className="text-[11px] text-[var(--os-ink-soft)]">
            {e.refillsLeft ?? 0} refills left · since {e.date}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-xl px-3 py-2 text-xs font-bold bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] hover:brightness-110 border border-transparent cursor-pointer"
            onClick={() =>
              updatePrescription(patientId, e.id, {
                supplyDays: (e.supplyDays ?? 0) + 30,
                refillsLeft: Math.max(0, (e.refillsLeft ?? 1) - 1),
              })
            }
          >
            Refill
          </button>
          <button
            type="button"
            className="rounded-xl px-3 py-2 text-xs font-bold bg-[var(--os-coral-soft)] text-[var(--os-coral)] border border-[var(--os-coral)]/25 hover:brightness-95 cursor-pointer"
            onClick={() =>
              updatePrescription(patientId, e.id, {
                status: 'stopped',
                stoppedReason: 'Stopped by clinician',
                adherencePct: e.adherencePct,
              })
            }
          >
            Stop
          </button>
        </div>
      </div>
    </article>
  );
}

export function MedicationsPanel({
  patient,
  onPrescribe,
}: {
  patient: Patient;
  onPrescribe?: () => void;
}) {
  const updatePrescription = useDentalStore((s) => s.updatePrescription);
  const [tab, setTab] = useState<MedTab>('current');
  const [composerOpen, setComposerOpen] = useState(false);
  const [rxItems, setRxItems] = useState<RxDraftItem[]>(() => [createEmptyRxDraft()]);
  const addPrescription = useDentalStore((s) => s.addPrescription);
  const activeSpecialist = useDentalStore((s) => s.activeSpecialist);

  const enriched = useMemo(
    () => patient.prescriptions.map(enrichPrescription),
    [patient.prescriptions]
  );
  const active = enriched.filter((r) => r.status !== 'stopped');
  const stopped = enriched.filter((r) => r.status === 'stopped');
  const adherence = weekAdherence(active);
  const firstOut = runsOutFirst(active);
  const dosesADay = active.reduce((n, r) => n + (r.timesPerDay ?? 0), 0);

  const tick = (rx: Prescription, slot: DoseSlot) => {
    const e = enrichPrescription(rx);
    const key = todayKey(slot);
    const has = e.takenKeys?.includes(key);
    const takenKeys = has
      ? (e.takenKeys ?? []).filter((k) => k !== key)
      : [...(e.takenKeys ?? []), key];
    const expected = (e.doseSlots?.length ?? 1) * 7;
    const weekKeys = takenKeys.filter((k) => k.slice(0, 10) >= weekStartISO());
    const adherencePct = Math.min(100, Math.round((weekKeys.length / Math.max(1, expected)) * 100));
    updatePrescription(patient.id, rx.id, { takenKeys, adherencePct: Math.max(adherencePct, 40) });
  };

  return (
    <div className="space-y-4 os-enter">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-[var(--os-ink)] tracking-tight">
            Medications
          </h2>
          <p className="text-xs text-[var(--os-ink-soft)] mt-1">
            {patient.name} · {active.length} active · {adherence}% of this week’s doses taken
          </p>
        </div>
        <button
          type="button"
          onClick={() => setComposerOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] px-4 py-2.5 text-xs font-extrabold hover:brightness-110 transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          {composerOpen ? 'Close Prescribe' : 'Prescribe'}
        </button>
      </div>

      {composerOpen && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            for (const item of rxItems) {
              if (!item.medication.trim()) continue;
              addPrescription(patient.id, {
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
            setRxItems([createEmptyRxDraft()]);
            setComposerOpen(false);
            if (onPrescribe) onPrescribe();
          }}
          className="p-3 rounded-2xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-2.5"
        >
          <MultiRxComposer items={rxItems} onChange={setRxItems} />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#166534] text-white font-bold text-xs cursor-pointer"
          >
            Save &amp; Send {rxItems.filter((r) => r.medication.trim()).length} Medicine(s) to Patient + Pharmacy
          </button>
        </form>
      )}

      <div className="flex gap-4 border-b border-[var(--os-line)] text-xs font-bold">
        {(
          [
            { id: 'current' as const, label: 'Current', count: active.length },
            { id: 'schedule' as const, label: 'Dose schedule' },
            { id: 'changes' as const, label: 'Changes' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`pb-2 border-b-2 transition cursor-pointer ${
              tab === t.id
                ? 'border-[var(--os-coral)] text-[var(--os-ink)]'
                : 'border-transparent text-[var(--os-ink-soft)] hover:text-[var(--os-ink)]'
            }`}
          >
            {t.label}
            {'count' in t && t.count != null ? (
              <span className="ml-1.5 inline-flex min-w-5 justify-center rounded-full bg-[var(--os-lime)] px-1.5 text-[10px] text-[var(--os-ink)]">
                {t.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {tab === 'current' && (
        <div className="space-y-3 os-stagger">
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-2xl bg-[var(--os-tile-1)] border border-[var(--os-line)] p-4">
              <p className="text-[10px] uppercase tracking-wider text-[var(--os-ink-soft)] font-bold">
                Active medicines
              </p>
              <p className="text-3xl font-extrabold text-[var(--os-ink)] mt-1">{active.length}</p>
            </div>
            <div className="rounded-2xl bg-[var(--os-tile-2)] border border-[var(--os-line)] p-4">
              <p className="text-[10px] uppercase tracking-wider text-[var(--os-ink-soft)] font-bold">
                Doses a day
              </p>
              <p className="text-3xl font-extrabold text-[var(--os-ink)] mt-1">{dosesADay}</p>
            </div>
            <div className="rounded-2xl bg-[var(--os-lime)] text-[var(--os-ink)] p-4">
              <p className="text-[10px] uppercase tracking-wider font-bold opacity-70 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Taken this week
              </p>
              <p className="text-3xl font-extrabold mt-1">{adherence}%</p>
            </div>
            <div className="rounded-2xl bg-[var(--os-tile-3)] border border-[var(--os-line)] p-4">
              <p className="text-[10px] uppercase tracking-wider text-[var(--os-ink-soft)] font-bold flex items-center gap-1">
                <TriangleAlert className="w-3.5 h-3.5 text-[var(--os-warn)]" /> Runs out first
              </p>
              <p className="text-sm font-extrabold text-[var(--os-ink)] mt-2 truncate">
                {firstOut?.medication.split(' ')[0] ?? '—'}
              </p>
              <p
                className={`text-xs font-bold mt-0.5 ${
                  (firstOut?.supplyDays ?? 99) <= 7
                    ? 'text-[var(--os-coral)]'
                    : 'text-[var(--os-ink-soft)]'
                }`}
              >
                {firstOut ? `${firstOut.supplyDays} days left` : 'No active Rx'}
              </p>
            </div>
          </div>

          {active.length === 0 ? (
            <p className="text-sm text-[var(--os-ink-soft)] text-center py-8">
              No active medications.
            </p>
          ) : (
            active.map((rx) => (
              <MedCard key={rx.id} patientId={patient.id} rx={rx} onTick={(slot) => tick(rx, slot)} />
            ))
          )}
        </div>
      )}

      {tab === 'schedule' && (
        <div className="rounded-2xl border border-[var(--os-line)] bg-[var(--os-panel)] overflow-hidden shadow-[var(--os-shadow)]">
          <div className="grid grid-cols-5 gap-px bg-[var(--os-line)] text-[10px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)]">
            <div className="bg-[var(--os-card-2)] p-2">Medicine</div>
            {DOSE_SLOTS.map((s) => (
              <div key={s.id} className="bg-[var(--os-card-2)] p-2 text-center">
                {s.label}
              </div>
            ))}
          </div>
          {active.map((rx) => {
            const e = enrichPrescription(rx);
            return (
              <div
                key={rx.id}
                className="grid grid-cols-5 gap-px bg-[var(--os-line)] text-xs border-t border-[var(--os-line)]"
              >
                <div className="bg-[var(--os-panel)] p-2.5 font-semibold text-[var(--os-ink)] truncate">
                  {e.medication}
                </div>
                {DOSE_SLOTS.map((s) => {
                  const on = e.doseSlots?.includes(s.id);
                  const taken = e.takenKeys?.includes(todayKey(s.id));
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={!on}
                      onClick={() => on && tick(rx, s.id)}
                      className={`bg-[var(--os-panel)] p-2.5 text-center font-mono transition ${
                        !on
                          ? 'text-[var(--os-line-2)]'
                          : taken
                            ? 'bg-[color-mix(in_srgb,var(--os-lime)_35%,white)] text-[var(--os-ink)]'
                            : 'text-[var(--os-ink-2)] hover:bg-[var(--os-card-2)]'
                      }`}
                    >
                      {on ? e.slotTimes?.[s.id] ?? s.defaultTime : '—'}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'changes' && (
        <div className="space-y-2">
          {[...active, ...stopped].map((rx) => (
            <div
              key={rx.id}
              className="rounded-2xl border border-[var(--os-line)] bg-[var(--os-panel)] px-3 py-2.5 flex justify-between gap-3 text-xs shadow-[var(--os-shadow)]"
            >
              <div>
                <p className="font-bold text-[var(--os-ink)]">
                  {rx.status === 'stopped' ? 'Stopped' : 'Started'} {rx.medication}
                </p>
                <p className="text-[var(--os-ink-soft)] mt-0.5">
                  {rx.stoppedReason ?? rx.purpose ?? rx.instructions}
                </p>
              </div>
              <p className="text-[var(--os-ink-soft)] font-mono shrink-0">{rx.date}</p>
            </div>
          ))}
          {!enriched.length && (
            <p className="text-sm text-[var(--os-ink-soft)] text-center py-8">
              No medication changes yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

function weekStartISO(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - diff);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
