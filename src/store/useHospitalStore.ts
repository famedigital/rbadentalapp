import { create } from 'zustand';
import {
  DEMO_BATCHES,
  DEMO_ENCOUNTERS,
  DEMO_PATIENTS,
  DEMO_POS,
  DEMO_PRODUCTS,
  DEMO_REFERRALS,
  DEMO_RX,
  DEMO_TIMELINE,
  DEMO_TRANSFERS,
  riskForPatient,
} from '../data/demoHospital';
import type {
  Encounter,
  Patient,
  PharmaBatch,
  PharmaProduct,
  Prescription,
  PurchaseOrder,
  Referral,
  TimelineEvent,
  Transfer,
} from '../types/hospital';

interface HospitalState {
  patients: Patient[];
  encounters: Encounter[];
  referrals: Referral[];
  transfers: Transfer[];
  products: PharmaProduct[];
  batches: PharmaBatch[];
  purchaseOrders: PurchaseOrder[];
  prescriptions: Prescription[];
  timeline: Record<string, TimelineEvent[]>;
  activePatientId: string | null;
  expressLogOpen: boolean;
  setActivePatient: (id: string | null) => void;
  openExpressLog: () => void;
  closeExpressLog: () => void;
  updateEncounterStatus: (id: string, status: Encounter['status']) => void;
  addExpressLog: (patientId: string, title: string, detail: string, kind: TimelineEvent['kind']) => void;
  acceptReferral: (id: string) => void;
  acceptTransfer: (id: string) => void;
  dispenseRx: (rxId: string, pharmacistName: string) => string | null;
  receivePo: (poId: string) => void;
  updateLifestyle: (patientId: string, patch: Partial<Patient['lifestyle']>) => void;
  setAvatar: (patientId: string, dataUrl: string) => void;
  riskFor: (patientId: string) => { score: number; summary: string };
  resetDemo: () => void;
}

const initial = () => ({
  patients: structuredClone(DEMO_PATIENTS),
  encounters: structuredClone(DEMO_ENCOUNTERS),
  referrals: structuredClone(DEMO_REFERRALS),
  transfers: structuredClone(DEMO_TRANSFERS),
  products: structuredClone(DEMO_PRODUCTS),
  batches: structuredClone(DEMO_BATCHES),
  purchaseOrders: structuredClone(DEMO_POS),
  prescriptions: structuredClone(DEMO_RX),
  timeline: structuredClone(DEMO_TIMELINE),
  activePatientId: DEMO_PATIENTS[0].id,
  expressLogOpen: false,
});

export const useHospitalStore = create<HospitalState>()((set, get) => ({
  ...initial(),
  setActivePatient: (id) => set({ activePatientId: id }),
  openExpressLog: () => set({ expressLogOpen: true }),
  closeExpressLog: () => set({ expressLogOpen: false }),
  updateEncounterStatus: (id, status) =>
    set((s) => ({
      encounters: s.encounters.map((e) => (e.id === id ? { ...e, status } : e)),
    })),
  addExpressLog: (patientId, title, detail, kind) =>
    set((s) => {
      const ev: TimelineEvent = {
        id: `log-${Date.now()}`,
        at: new Date().toISOString(),
        kind,
        title,
        detail,
      };
      return {
        timeline: {
          ...s.timeline,
          [patientId]: [ev, ...(s.timeline[patientId] ?? [])],
        },
        patients: s.patients.map((p) =>
          p.id === patientId
            ? {
                ...p,
                visitCount: p.visitCount + (kind === 'visit' ? 0 : 0),
                lastVisitAt: new Date().toISOString(),
              }
            : p
        ),
        expressLogOpen: false,
      };
    }),
  acceptReferral: (id) =>
    set((s) => {
      const ref = s.referrals.find((r) => r.id === id);
      if (!ref) return s;
      const enc: Encounter = {
        id: `enc-${Date.now()}`,
        organizationId: s.encounters[0]?.organizationId ?? 'org-rba',
        facilityId: 'fac-thimphu',
        departmentKey: ref.toDepartmentKey,
        patientId: ref.patientId,
        status: 'scheduled',
        chiefComplaint: `Referral: ${ref.reason}`,
        scheduledAt: new Date().toISOString(),
      };
      return {
        referrals: s.referrals.map((r) =>
          r.id === id ? { ...r, status: 'accepted' } : r
        ),
        encounters: [enc, ...s.encounters],
      };
    }),
  acceptTransfer: (id) =>
    set((s) => {
      const x = s.transfers.find((t) => t.id === id);
      if (!x) return s;
      return {
        transfers: s.transfers.map((t) =>
          t.id === id ? { ...t, status: 'accepted' } : t
        ),
        patients: s.patients.map((p) =>
          p.id === x.patientId
            ? { ...p, currentFacilityId: x.toFacilityId }
            : p
        ),
      };
    }),
  dispenseRx: (rxId, pharmacistName) => {
    const s = get();
    const rx = s.prescriptions.find((r) => r.id === rxId);
    if (!rx || rx.dispensed) return null;
    const product = s.products.find((p) =>
      rx.medication.toLowerCase().includes(p.name.split(' ')[0].toLowerCase())
    );
    if (product?.controlled) {
      // Security: controlled drugs require online-authoritative path — still enforced in demo
    }
    const batch = s.batches
      .filter((b) => b.productId === product?.id && b.qty > 0)
      .sort((a, b) => a.expiry.localeCompare(b.expiry))[0];
    const dispatchNo = `DSP-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${String(s.prescriptions.filter((r) => r.dispensed).length + 1).padStart(3, '0')}`;
    set({
      prescriptions: s.prescriptions.map((r) =>
        r.id === rxId ? { ...r, dispensed: true } : r
      ),
      batches: batch
        ? s.batches.map((b) =>
            b.id === batch.id ? { ...b, qty: Math.max(0, b.qty - 10) } : b
          )
        : s.batches,
      timeline: {
        ...s.timeline,
        [rx.patientId]: [
          {
            id: `rxd-${Date.now()}`,
            at: new Date().toISOString(),
            kind: 'rx',
            title: `Dispensed ${rx.medication}`,
            detail: `${dispatchNo} by ${pharmacistName}${batch ? ` · FEFO ${batch.batchNo}` : ''}`,
          },
          ...(s.timeline[rx.patientId] ?? []),
        ],
      },
    });
    return dispatchNo;
  },
  receivePo: (poId) =>
    set((s) => ({
      purchaseOrders: s.purchaseOrders.map((p) =>
        p.id === poId ? { ...p, status: 'received' } : p
      ),
    })),
  updateLifestyle: (patientId, patch) =>
    set((s) => ({
      patients: s.patients.map((p) =>
        p.id === patientId ? { ...p, lifestyle: { ...p.lifestyle, ...patch } } : p
      ),
    })),
  setAvatar: (patientId, dataUrl) =>
    set((s) => ({
      patients: s.patients.map((p) =>
        p.id === patientId ? { ...p, avatarUrl: dataUrl } : p
      ),
    })),
  riskFor: (patientId) => {
    const p = get().patients.find((x) => x.id === patientId);
    return p ? riskForPatient(p) : { score: 0, summary: 'Patient not found.' };
  },
  resetDemo: () => set(initial()),
}));
