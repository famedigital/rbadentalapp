import type { DoseSlot, Prescription } from '../types/dental';

export interface RxDraftItem {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  buyExternal: boolean;
}

export function createEmptyRxDraft(defaults?: Partial<RxDraftItem>): RxDraftItem {
  return {
    id: `rx-draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    medication: defaults?.medication ?? '',
    dosage: defaults?.dosage ?? '1 Tablet',
    frequency: defaults?.frequency ?? 'TID (After meals)',
    duration: defaults?.duration ?? '5 Days',
    instructions: defaults?.instructions ?? 'Complete full course.',
    buyExternal: defaults?.buyExternal ?? false,
  };
}

export const DOSE_SLOTS: Array<{ id: DoseSlot; label: string; defaultTime: string }> = [
  { id: 'morning', label: 'Morning', defaultTime: '08:00' },
  { id: 'midday', label: 'Midday', defaultTime: '13:00' },
  { id: 'evening', label: 'Evening', defaultTime: '19:00' },
  { id: 'night', label: 'Night', defaultTime: '22:30' },
];

function inferSlots(frequency: string): DoseSlot[] {
  const f = frequency.toLowerCase();
  if (f.includes('qid') || f.includes('×4') || f.includes('x4')) {
    return ['morning', 'midday', 'evening', 'night'];
  }
  if (f.includes('tid') || f.includes('tds') || f.includes('×3') || f.includes('x3')) {
    return ['morning', 'midday', 'evening'];
  }
  if (f.includes('bid') || f.includes('bd') || f.includes('×2') || f.includes('x2')) {
    return ['morning', 'evening'];
  }
  if (f.includes('hs') || f.includes('night')) return ['night'];
  return ['morning'];
}

export function enrichPrescription(rx: Prescription): Prescription {
  if (rx.status === 'stopped') {
    return {
      ...rx,
      timesPerDay: rx.timesPerDay ?? 0,
      doseSlots: rx.doseSlots ?? [],
      adherencePct: rx.adherencePct ?? 0,
      supplyDays: rx.supplyDays ?? 0,
      refillsLeft: rx.refillsLeft ?? 0,
    };
  }
  const doseSlots = rx.doseSlots?.length ? rx.doseSlots : inferSlots(rx.frequency);
  const timesPerDay = rx.timesPerDay ?? doseSlots.length;
  const slotTimes: Partial<Record<DoseSlot, string>> = { ...rx.slotTimes };
  for (const s of DOSE_SLOTS) {
    if (doseSlots.includes(s.id) && !slotTimes[s.id]) slotTimes[s.id] = s.defaultTime;
  }
  return {
    ...rx,
    status: rx.status ?? 'active',
    doseSlots,
    timesPerDay,
    slotTimes,
    takenKeys: rx.takenKeys ?? [],
    adherencePct: rx.adherencePct ?? 78,
    supplyDays: rx.supplyDays ?? 14,
    refillsLeft: rx.refillsLeft ?? 2,
    purpose: rx.purpose ?? rx.instructions,
  };
}

export function weekAdherence(rxs: Prescription[]): number {
  const active = rxs.map(enrichPrescription).filter((r) => r.status !== 'stopped');
  if (!active.length) return 0;
  const sum = active.reduce((n, r) => n + (r.adherencePct ?? 0), 0);
  return Math.round(sum / active.length);
}

export function runsOutFirst(rxs: Prescription[]): Prescription | null {
  const active = rxs
    .map(enrichPrescription)
    .filter((r) => r.status !== 'stopped' && typeof r.supplyDays === 'number');
  if (!active.length) return null;
  return active.sort((a, b) => (a.supplyDays ?? 99) - (b.supplyDays ?? 99))[0];
}

export function todayKey(slot: DoseSlot): string {
  const d = new Date();
  const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  return `${iso}:${slot}`;
}
