import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  LayoutGrid,
  List,
  MessageCircle,
  Package,
  Pill,
  Plus,
  Printer,
  Search,
  ShieldAlert,
  ShoppingBag,
  Tag,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { PrintCenterSheet } from '../print/PrintCenterSheet';
import { TvsStickerSheet, type StickerData } from './TvsStickerSheet';
import { BottomSheet } from '../layout/BottomSheet';
import { buildWhatsAppUrl } from '../../data/clinicalProtocols';
import type { PharmacyItem } from '../../types/dental';

const DENTAL_FORMULARY = [
  {
    drug: 'Amoxicillin 500mg',
    adultDose: '500mg PO q8h x 5–7 days',
    pediatricDose: '20–40 mg/kg/day div q8h',
    maxDaily: '3,000 mg/day',
    pregnancy: 'Category B (Safe)',
    interactions: 'Contraindicated in Penicillin allergy. Reduces oral contraceptive efficacy.',
  },
  {
    drug: 'Azithromycin 500mg',
    adultDose: '500mg Day 1, then 250–500mg OD x 3–5d',
    pediatricDose: '10 mg/kg Day 1, then 5 mg/kg OD',
    maxDaily: '500 mg/day',
    pregnancy: 'Category B',
    interactions: 'Penicillin-safe alternative. Caution with QT-prolonging drugs & warfarin.',
  },
  {
    drug: 'Metronidazole 400mg',
    adultDose: '400mg PO q8h x 5 days (Anaerobes)',
    pediatricDose: '7.5 mg/kg q8h',
    maxDaily: '2,400 mg/day',
    pregnancy: 'Avoid 1st Trimester',
    interactions: 'SEVERE Disulfiram reaction with Alcohol (avoid 48h post-course). Potentiates Warfarin.',
  },
  {
    drug: 'Ibuprofen 400mg',
    adultDose: '400–600mg PO q6–8h PRN pain',
    pediatricDose: '5–10 mg/kg q6–8h',
    maxDaily: '2,400 mg/day',
    pregnancy: 'Avoid 3rd Trimester',
    interactions: 'Caution in Hypertension, PUD/Gastritis, CKD, and Anticoagulant therapy.',
  },
  {
    drug: 'Chlorhexidine 0.12% Rinse',
    adultDose: '15 mL swish 30s BID (do not swallow)',
    pediatricDose: '≥12 yrs: 15 mL BID',
    maxDaily: '30 mL/day',
    pregnancy: 'Safe (Topical)',
    interactions: 'Wait 30 min after toothpaste (SLS inactivates CHX). May cause extrinsic staining.',
  },
];

export const PharmacyView: React.FC = () => {
  const patients = useDentalStore((s) => s.patients);
  const pharmacy = useDentalStore((s) => s.pharmacy);
  const dispenseAudit = useDentalStore((s) => s.dispenseAudit ?? []);
  const stockLedger = useDentalStore((s) => s.stockLedger ?? []);
  const dispensePrescription = useDentalStore((s) => s.dispensePrescription);
  const adjustPharmacyStock = useDentalStore((s) => s.adjustPharmacyStock);
  const addPharmacyItem = useDentalStore((s) => s.addPharmacyItem);

  const [tab, setTab] = useState<'dispense' | 'register' | 'inventory' | 'formulary' | 'audit' | 'reports'>('dispense');
  const [dispenseView, setDispenseView] = useState<'table' | 'board'>('table');
  const [rxLaneMap, setRxLaneMap] = useState<Record<string, 'received' | 'filling' | 'check'>>({});
  const [posCart, setPosCart] = useState<
    Array<{ id: string; name: string; qty: number; priceNu: number; batchNo?: string }>
  >([]);
  const [rxFilter, setRxFilter] = useState<'pending' | 'dispensed' | 'all'>('all');
  const [selectedRxKey, setSelectedRxKey] = useState<string | null>(null);
  const [lookup, setLookup] = useState('');
  const [selectedPatientId, setSelectedPatientId] = useState<string>(patients[0]?.id ?? '');
  const [fiveRights, setFiveRights] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [printOpen, setPrintOpen] = useState(false);
  const [addMedOpen, setAddMedOpen] = useState(false);
  const [stickerData, setStickerData] = useState<StickerData | null>(null);

  // Add Medicine Form
  const [medName, setMedName] = useState('');
  const [medGeneric, setMedGeneric] = useState('');
  const [medStrength, setMedStrength] = useState('500 mg');
  const [medCategory, setMedCategory] = useState<PharmacyItem['category']>('Antibiotic');
  const [medStock, setMedStock] = useState('100');
  const [medBatch, setMedBatch] = useState('RBA-26X');
  const [medExpiry, setMedExpiry] = useState('2028-01');

  const matchedPatients = useMemo(() => {
    const q = lookup.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        (p.cid ?? '').toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q) ||
        p.serviceNo.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q)
    );
  }, [patients, lookup]);

  const activePatient =
    matchedPatients.find((p) => p.id === selectedPatientId) ?? matchedPatients[0] ?? patients[0];

  const lowStockCount = pharmacy.filter((i) => i.stock <= i.reorderLevel).length;
  const nearExpiryItems = pharmacy.filter((i) => i.expiry <= '2027-06');
  const totalStockIn = stockLedger
    .filter((s) => s.type === 'IN')
    .reduce((acc, s) => acc + s.qty, 0);
  const totalStockOut = stockLedger
    .filter((s) => s.type === 'OUT')
    .reduce((acc, s) => acc + s.qty, 0);

  const getWarningsForPatient = (patient: (typeof patients)[number], med: string): string[] => {
    const warnings: string[] = [];
    const lowerMed = med.toLowerCase();
    const allergies = patient.allergies.map((a) => a.toLowerCase());
    const conditions = patient.systemicConditions.map((c) => c.toLowerCase());

    if (
      allergies.some((a) => a.includes('penicillin')) &&
      (lowerMed.includes('amoxicillin') || lowerMed.includes('ampicillin'))
    ) {
      warnings.push('CRITICAL: Beta-Lactam / Penicillin Allergy Contraindication!');
    }
    if (
      allergies.some((a) => a.includes('aspirin') || a.includes('nsaid')) &&
      (lowerMed.includes('ibuprofen') || lowerMed.includes('aspirin'))
    ) {
      warnings.push('CRITICAL: NSAID / Aspirin Allergy!');
    }
    if (
      conditions.some((c) => c.includes('hypertension')) &&
      lowerMed.includes('ibuprofen')
    ) {
      warnings.push('Caution: NSAID may elevate BP in Hypertension.');
    }
    return warnings;
  };

  const allRxRows = useMemo(() => {
    const q = lookup.trim().toLowerCase();
    return patients.flatMap((p) =>
      p.prescriptions
        .filter((rx) => {
          if (rxFilter === 'pending' && rx.dispensed) return false;
          if (rxFilter === 'dispensed' && !rx.dispensed) return false;
          if (!q) return true;
          return (
            p.name.toLowerCase().includes(q) ||
            (p.cid ?? '').toLowerCase().includes(q) ||
            p.serviceNo.toLowerCase().includes(q) ||
            p.phone.toLowerCase().includes(q) ||
            rx.medication.toLowerCase().includes(q) ||
            rx.prescriber.toLowerCase().includes(q)
          );
        })
        .map((rx) => ({
          key: `${p.id}-${rx.id}`,
          patient: p,
          rx,
          department: p.specialtyRecords?.[0]?.department ?? 'Dental OPD',
          matchedStock: pharmacy.find((ph) =>
            rx.medication.toLowerCase().includes(ph.name.split(' ')[0].toLowerCase())
          ),
        }))
    );
  }, [patients, pharmacy, lookup, rxFilter]);

  const activeRxRow = allRxRows.find((r) => r.key === selectedRxKey) ?? null;

  const openStickerForRow = (
    p: (typeof patients)[number],
    rx: (typeof patients)[number]['prescriptions'][number]
  ) => {
    const matchedStock = pharmacy.find((ph) =>
      rx.medication.toLowerCase().includes(ph.name.split(' ')[0].toLowerCase())
    );
    const matchedAudit = dispenseAudit.find(
      (a) => a.patientId === p.id && a.medication === rx.medication
    );
    setStickerData({
      dispatchNo: matchedAudit?.dispatchNo ?? `DSP-${rx.id.slice(-4).toUpperCase()}`,
      regNo: p.serviceNo === 'PUBLIC' ? `CID-${p.cid.slice(-5)}` : p.serviceNo,
      cid: p.cid,
      patientName: `${p.rank ? `${p.rank} ` : ''}${p.name}`,
      medication: rx.medication,
      dosage: rx.dosage,
      duration: rx.duration,
      batchNo: matchedStock?.batchNo ?? 'RBA-26A',
      expiry: matchedStock?.expiry ?? '2027-12',
      prescriber: rx.prescriber,
      pharmacist: rx.dispensedBy ?? 'Hav. Sangay Dorji',
      timestamp: rx.dispensedAt ?? rx.date,
      defaultMeal: rx.instructions.toLowerCase().includes('before') ? 'Before Meal' : 'After Meal',
    });
  };

  const handleAddMedicine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!medName.trim()) return;
    addPharmacyItem({
      name: medName.trim(),
      genericName: medGeneric.trim() || medName.trim(),
      strength: medStrength.trim(),
      dosageForm: 'Tablet',
      category: medCategory,
      stock: Number(medStock) || 100,
      reorderLevel: 30,
      unit: 'Units',
      batchNo: medBatch.trim() || 'RBA-NEW',
      expiry: medExpiry,
      storage: 'Room (15–25°C)',
    });
    setAddMedOpen(false);
    setMedName('');
    setMedGeneric('');
    setToast('New medication added to FEFO Inventory');
    setTimeout(() => setToast(null), 2400);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="shrink-0 px-3 lg:px-4 pt-3 pb-2 space-y-2 border-b border-[var(--os-line)] bg-[color-mix(in_srgb,var(--os-paper-mint)_70%,white)]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="w-8 h-8 rounded-xl flex items-center justify-center text-white text-[11px] font-extrabold shrink-0"
                style={{ background: 'var(--os-pharmacy-green)' }}
              >
                Rx
              </span>
              <div>
                <h1 className="text-base lg:text-lg font-extrabold text-[var(--os-ink)] tracking-tight">
                  Pharmacy
                </h1>
                <p className="text-[11px] text-[var(--os-ink-soft)]">
                  Register · FEFO stock · Dispense & stickers
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'dispense', label: 'Dispense & Queue', icon: Pill },
              { id: 'register', label: 'Register POS', icon: ShoppingBag },
              {
                id: 'inventory',
                label: `Stock IN/OUT (${pharmacy.length})${lowStockCount > 0 ? ` • ${lowStockCount} Low` : ''}`,
                icon: Package,
              },
              { id: 'formulary', label: 'Formulary', icon: BookOpen },
              { id: 'audit', label: `Audit (${dispenseAudit.length})`, icon: ClipboardList },
              { id: 'reports', label: 'Reports', icon: BarChart3 },
            ].map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id as typeof tab)}
                  style={active ? { background: 'var(--os-pharmacy-green)' } : undefined}
                  className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 shrink-0 border transition ${
                    active
                      ? 'border-transparent text-white'
                      : 'bg-[var(--os-panel)] text-[var(--os-ink-soft)] border-[var(--os-line)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {tab === 'dispense' && (
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--os-ink-soft)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder="Lookup Patient by Bhutan CID, Phone No., Service No., or Name..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)] placeholder:text-[var(--os-ink-soft)] focus:outline-none focus:ring-2 focus:ring-sky-400/30"
            />
          </div>
        )}
      </div>

      {toast && (
        <div className="mx-4 lg:mx-6 mt-2.5 px-3 py-2 rounded-xl bg-[#dcfce7] border border-[#22c55e]/40 text-xs font-semibold text-[#166534] flex items-center gap-2 shrink-0">
          <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" />
          {toast}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3 lg:px-4 py-2 space-y-2.5 no-scrollbar">
        {/* 1. DISPENSE & STICKERS DATA TABLE + MODAL */}
        {tab === 'dispense' && (
          <div className="space-y-3">
            {/* Compact 1-line Vialo Dispensary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <div className="px-3 py-1.5 rounded-xl bg-[#fef3c7]/75 border border-[#f59e0b]/25 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[#92400e]">Pending Rx</span>
                <span className="text-sm font-extrabold text-[#92400e] tabular-nums">
                  {patients.reduce((s, p) => s + p.prescriptions.filter((r) => !r.dispensed).length, 0)}
                </span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[#dcfce7]/80 border border-[#22c55e]/25 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[#166534]">Dispensed</span>
                <span className="text-sm font-extrabold text-[#166534] tabular-nums">
                  {patients.reduce((s, p) => s + p.prescriptions.filter((r) => r.dispensed).length, 0)}
                </span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[#fee2e2]/75 border border-[#ef4444]/25 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[#991b1b]">Low Stock</span>
                <span className="text-sm font-extrabold text-[#991b1b] tabular-nums">{lowStockCount}</span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[var(--os-ink-soft)]">Near Expiry</span>
                <span className="text-sm font-extrabold text-[var(--os-ink)] tabular-nums">{nearExpiryItems.length}</span>
              </div>
            </div>
            {/* Queue Filter Tabs + 5-Rights Verification */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { id: 'all', label: `All Rx (${patients.reduce((s, p) => s + p.prescriptions.length, 0)})` },
                  {
                    id: 'pending',
                    label: `Pending (${patients.reduce((s, p) => s + p.prescriptions.filter((r) => !r.dispensed).length, 0)})`,
                  },
                  {
                    id: 'dispensed',
                    label: `Dispensed (${patients.reduce((s, p) => s + p.prescriptions.filter((r) => r.dispensed).length, 0)})`,
                  },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setRxFilter(f.id as typeof rxFilter)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border shrink-0 cursor-pointer transition ${
                      rxFilter === f.id
                        ? 'gemini-btn border-transparent'
                        : 'glass-card text-[var(--os-ink-2)] border-[var(--os-line)]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-1 bg-[var(--os-panel)] border border-[var(--os-line)] rounded-xl p-0.5">
                <button
                  type="button"
                  onClick={() => setDispenseView('table')}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    dispenseView === 'table'
                      ? 'bg-[var(--os-pharmacy-green)] text-white'
                      : 'text-[var(--os-ink-soft)]'
                  }`}
                >
                  <List className="w-3 h-3" /> Table
                </button>
                <button
                  type="button"
                  onClick={() => setDispenseView('board')}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    dispenseView === 'board'
                      ? 'bg-[var(--os-pharmacy-green)] text-white'
                      : 'text-[var(--os-ink-soft)]'
                  }`}
                >
                  <LayoutGrid className="w-3 h-3" /> 4-Lane Board
                </button>
              </div>

              <label className="flex items-center gap-2 px-3 py-1.5 rounded-xl glass-card text-[11px] text-[var(--os-ink-2)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={fiveRights}
                  onChange={(e) => setFiveRights(e.target.checked)}
                  className="accent-sky-400"
                />
                <span>
                  <strong>5-Rights Verified</strong> (CID, Drug, Dose, Route, Counseling)
                </span>
              </label>
            </div>

            {/* Vialo 4-Lane Rx Queue Board */}
            {dispenseView === 'board' && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5 os-page-enter">
                {[
                  { id: 'received', title: '1. Received', badge: 'bg-[#e0f2fe] text-[#075985]', cardBg: 'bg-[var(--os-panel)]' },
                  { id: 'filling', title: '2. Filling', badge: 'bg-[#fef3c7] text-[#92400e]', cardBg: 'bg-[#fffbeb]' },
                  { id: 'check', title: '3. Pharmacist Check', badge: 'bg-[#1b1a18] text-white', cardBg: 'bg-[var(--os-card-2)]' },
                  { id: 'ready', title: '4. Ready / Dispensed', badge: 'bg-[#dcfce7] text-[#166534]', cardBg: 'bg-[#f0fdf4]' },
                ].map((lane) => {
                  const laneRows = allRxRows.filter((row) => {
                    if (row.rx.dispensed) return lane.id === 'ready';
                    const stage = rxLaneMap[row.key] ?? 'received';
                    return stage === lane.id;
                  });
                  return (
                    <div key={lane.id} className="p-2.5 rounded-2xl glass-card space-y-2">
                      <div className="flex items-center justify-between">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${lane.badge}`}>
                          {lane.title}
                        </span>
                        <span className="text-[11px] font-extrabold text-[var(--os-ink-soft)] tabular-nums">
                          {laneRows.length}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {laneRows.length === 0 ? (
                          <p className="text-[11px] text-[var(--os-ink-soft)] py-4 text-center">Empty lane</p>
                        ) : (
                          laneRows.map((row) => {
                            const warnings = getWarningsForPatient(row.patient, row.rx.medication);
                            return (
                              <div
                                key={row.key}
                                onClick={() => setSelectedRxKey(row.key)}
                                className={`p-2.5 rounded-xl border border-[var(--os-line)] ${lane.cardBg} space-y-1.5 cursor-pointer os-card-lift`}
                              >
                                <div className="flex items-start justify-between gap-1.5">
                                  <p className="text-xs font-extrabold text-[var(--os-ink)] leading-snug">
                                    {row.rx.medication}
                                  </p>
                                  {warnings.length > 0 && (
                                    <span className="px-1.5 py-0.5 rounded bg-[#fee2e2] text-[#991b1b] text-[9px] font-bold shrink-0">
                                      Alert
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] text-[var(--os-ink-soft)]">
                                  {row.patient.rank ? `${row.patient.rank} ` : ''}{row.patient.name} · {row.rx.dosage}
                                </p>
                                <div className="flex items-center justify-between gap-1 pt-1">
                                  {lane.id === 'received' && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setRxLaneMap((m) => ({ ...m, [row.key]: 'filling' }));
                                      }}
                                      className="px-2 py-1 rounded-lg bg-[#fef3c7] text-[#92400e] text-[10px] font-bold cursor-pointer"
                                    >
                                      Start Filling →
                                    </button>
                                  )}
                                  {lane.id === 'filling' && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setRxLaneMap((m) => ({ ...m, [row.key]: 'check' }));
                                      }}
                                      className="px-2 py-1 rounded-lg bg-[#1b1a18] text-white text-[10px] font-bold cursor-pointer"
                                    >
                                      Send to Check →
                                    </button>
                                  )}
                                  {lane.id === 'check' && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (!fiveRights) return;
                                        dispensePrescription(row.patient.id, row.rx.id, 'Hav. Sangay Dorji');
                                        setToast(`Verified & Dispensed ${row.rx.medication} to ${row.patient.name}`);
                                        setTimeout(() => setToast(null), 2600);
                                      }}
                                      className="px-2 py-1 rounded-lg bg-[#1a5c3a] text-white text-[10px] font-bold cursor-pointer"
                                    >
                                      ✓ Verify &amp; Dispense
                                    </button>
                                  )}
                                  {lane.id === 'ready' && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        openStickerForRow(row.patient, row.rx);
                                      }}
                                      className="px-2 py-1 rounded-lg bg-[#dcfce7] text-[#166534] text-[10px] font-bold cursor-pointer"
                                    >
                                      Print Sticker
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Desktop Data Table */}
            <div className={`${dispenseView === 'table' ? 'hidden md:block' : 'hidden'} glass-card rounded-2xl overflow-hidden`}>
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--os-line)] bg-[var(--os-card-2)] text-[10px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)]">
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Patient &amp; CID</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3">Prescribed By</th>
                    <th className="py-2.5 px-3">Medication &amp; Regimen</th>
                    <th className="py-2.5 px-3">Safety</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-xs">
                  {allRxRows.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-[var(--os-ink-soft)]">
                        No prescriptions match this filter.
                      </td>
                    </tr>
                  ) : (
                    allRxRows.map((row) => {
                      const warnings = getWarningsForPatient(row.patient, row.rx.medication);
                      return (
                        <tr
                          key={row.key}
                          onClick={() => {
                            setSelectedPatientId(row.patient.id);
                            setSelectedRxKey(row.key);
                          }}
                          className="hover:bg-[var(--os-card-2)] transition cursor-pointer group"
                        >
                          <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--os-ink-2)] whitespace-nowrap">
                            {row.rx.date}
                          </td>
                          <td className="py-2.5 px-3">
                            <p className="font-bold text-[var(--os-ink)] group-hover:text-[var(--os-coral)] transition">
                              {row.patient.rank ? `${row.patient.rank} ` : ''}
                              {row.patient.name}
                            </p>
                            <p className="text-[10px] font-mono text-[var(--os-ink-soft)]">
                              CID {row.patient.cid} • {row.patient.serviceNo}
                            </p>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded-lg bg-[var(--os-coral-soft)] text-[var(--os-coral)] text-[10px] font-bold">
                              {row.department}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-[11px] text-[var(--os-ink-2)]">
                            {row.rx.prescriber}
                          </td>
                          <td className="py-2.5 px-3">
                            <p className="font-bold text-[var(--os-ink)]">{row.rx.medication}</p>
                            <p className="text-[10px] text-[#92400e]">
                              {row.rx.dosage} • {row.rx.frequency} • {row.rx.duration}
                            </p>
                          </td>
                          <td className="py-2.5 px-3">
                            {warnings.length > 0 || row.patient.allergies.length > 0 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#fee2e2] text-[#991b1b] border border-[#ef4444]/30 text-[10px] font-bold">
                                <AlertTriangle className="w-3 h-3" />
                                {warnings.length > 0 ? 'Interaction' : row.patient.allergies[0]}
                              </span>
                            ) : (
                              <span className="text-[10px] font-semibold text-[#166534]">Safe</span>
                            )}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                                row.rx.dispensed
                                  ? 'bg-[#dcfce7] text-[#166534] border-[#22c55e]/35'
                                  : 'bg-[#fef3c7] text-[#92400e] border-[#f59e0b]/40'
                              }`}
                            >
                              {row.rx.dispensed ? 'Dispensed' : 'Pending'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openStickerForRow(row.patient, row.rx);
                                }}
                                className="px-2.5 py-1.5 rounded-xl gemini-gold-btn font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                              >
                                <Tag className="w-3 h-3" />
                                Print Sticker
                              </button>
                              {!row.rx.dispensed && (
                                <button
                                  type="button"
                                  disabled={!fiveRights}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedPatientId(row.patient.id);
                                    dispensePrescription(
                                      row.patient.id,
                                      row.rx.id,
                                      'Hav. Sangay Dorji'
                                    );
                                    setToast(`Dispensed ${row.rx.medication} (Free of Cost)`);
                                    setTimeout(() => setToast(null), 2600);
                                  }}
                                  className="px-2.5 py-1.5 rounded-xl bg-[#1a5c3a] disabled:opacity-40 text-white font-bold text-[10px] cursor-pointer"
                                >
                                  Dispense
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Rows (Tap to Open Modal) */}
            <div className={`${dispenseView === 'table' ? 'md:hidden' : 'hidden'} space-y-2`}>
              {allRxRows.map((row) => (
                <div
                  key={row.key}
                  onClick={() => {
                    setSelectedPatientId(row.patient.id);
                    setSelectedRxKey(row.key);
                  }}
                  className="p-3 rounded-2xl glass-card border border-[var(--os-line)] space-y-2 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold text-[var(--os-ink)]">{row.rx.medication}</p>
                      <p className="text-[10px] text-[#92400e]">
                        {row.rx.dosage} • {row.rx.frequency} • {row.rx.duration}
                      </p>
                      <p className="text-[10px] text-[var(--os-ink-soft)] mt-0.5">
                        {row.patient.name} • {row.department} • {row.rx.prescriber}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono text-[var(--os-ink-soft)]">{row.rx.date}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        row.rx.dispensed
                          ? 'bg-[#dcfce7] text-[#166534] border-[#22c55e]/35'
                          : 'bg-[#fef3c7] text-[#92400e] border-[#f59e0b]/40'
                      }`}
                    >
                      {row.rx.dispensed ? 'Dispensed' : 'Pending'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        openStickerForRow(row.patient, row.rx);
                      }}
                      className="px-2.5 py-1 rounded-xl gemini-gold-btn font-bold text-[10px] flex items-center gap-1"
                    >
                      <Tag className="w-3 h-3" />
                      Print Sticker
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 1B. VIALO COUNTER REGISTER (POS) */}
        {tab === 'register' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 os-page-enter">
            <div className="lg:col-span-7 space-y-3">
              {/* Pickup Shelf */}
              <div className="p-3.5 rounded-2xl glass-card space-y-2">
                <p className="text-xs font-extrabold text-[#166534]">
                  Pickup Shelf (Ready Bagged Rx)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {allRxRows.filter((r) => r.rx.dispensed).slice(0, 4).map((row) => (
                    <button
                      key={row.key}
                      type="button"
                      onClick={() =>
                        setPosCart((prev) => [
                          ...prev,
                          { id: row.key, name: `${row.rx.medication} (${row.patient.name.split(' ')[0]})`, qty: 1, priceNu: 0 },
                        ])
                      }
                      className="p-2.5 rounded-xl bg-[#f0fdf4] border border-[#22c55e]/30 text-left os-card-lift cursor-pointer"
                    >
                      <p className="text-xs font-bold text-[var(--os-ink)] truncate">{row.rx.medication}</p>
                      <p className="text-[10px] text-[#166534] truncate">
                        {row.patient.name} · Nu. 0 (RBA Free Issue)
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Front Store / FEFO Quick Add */}
              <div className="p-3.5 rounded-2xl glass-card space-y-2">
                <p className="text-xs font-extrabold text-[var(--os-ink)]">
                  Front Store &amp; FEFO Dispensary Items
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {pharmacy.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setPosCart((prev) => [
                          ...prev,
                          { id: `${item.id}-${Date.now()}`, name: item.name, qty: 1, priceNu: 45, batchNo: item.batchNo },
                        ])
                      }
                      className="p-2.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-left flex items-center justify-between gap-2 os-card-lift cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[var(--os-ink)] truncate">{item.name}</p>
                        <p className="text-[10px] font-mono text-[var(--os-ink-soft)]">
                          Batch {item.batchNo} · Exp {item.expiry} · {item.stock} left
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-lg bg-[var(--os-pharmacy-green)] text-white text-[10px] font-bold shrink-0">
                        + Add
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: This Sale Basket */}
            <div className="lg:col-span-5 p-4 rounded-2xl glass-card space-y-3 h-fit">
              <div className="flex items-center justify-between">
                <p className="text-sm font-extrabold text-[var(--os-ink)]">This Sale / Issue</p>
                <span className="px-2 py-0.5 rounded-full bg-[var(--os-card-2)] text-[10px] font-bold text-[var(--os-ink-soft)]">
                  {posCart.length} items
                </span>
              </div>
              {posCart.length === 0 ? (
                <p className="text-xs text-[var(--os-ink-soft)] py-6 text-center">
                  Tap any Pickup Shelf Rx or Front Store item to add.
                </p>
              ) : (
                <div className="space-y-1.5 max-h-60 overflow-y-auto">
                  {posCart.map((c) => (
                    <div
                      key={c.id}
                      className="p-2 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-[var(--os-ink)] truncate">{c.name}</span>
                      <span className="font-mono font-bold text-[var(--os-ink)] shrink-0">
                        {c.priceNu === 0 ? 'FREE' : `Nu. ${c.priceNu}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div className="pt-2 border-t border-[var(--os-line)] flex items-center justify-between text-sm font-extrabold">
                <span>Total</span>
                <span className="tabular-nums">
                  Nu. {posCart.reduce((sum, c) => sum + c.priceNu * c.qty, 0)}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Gov / Free', 'Card', 'Cash'] as const).map((method) => (
                  <button
                    key={method}
                    type="button"
                    disabled={posCart.length === 0}
                    onClick={() => {
                      setToast(`Completed ${method} checkout (${posCart.length} items).`);
                      setPosCart([]);
                      setTimeout(() => setToast(null), 2600);
                    }}
                    className="py-2 rounded-xl bg-[var(--os-pharmacy-green)] disabled:opacity-40 text-white text-[11px] font-bold cursor-pointer"
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 2. FEFO & CONTROLLED INVENTORY */}
        {tab === 'inventory' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[var(--os-ink-2)]">
                FEFO Stock Control ({pharmacy.length} items)
              </p>
              <button
                type="button"
                onClick={() => setAddMedOpen(true)}
                className="px-3 py-1.5 rounded-xl gemini-gold-btn font-bold text-xs flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Medicine
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {pharmacy.map((item) => {
                const isLow = item.stock <= item.reorderLevel;
                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-2xl glass-card space-y-2 ${
                      isLow ? 'border-rose-500/40' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-xs font-bold text-[var(--os-ink)]">{item.name}</p>
                          {item.controlled && (
                            <span className="px-1.5 py-0.5 rounded bg-[#fef3c7] text-[#92400e] text-[8px] font-bold uppercase">
                              Controlled
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-[var(--os-ink-soft)]">
                          {item.genericName} • {item.dosageForm}
                        </p>
                        <p className="text-[10px] font-mono text-[var(--os-ink-soft)]">
                          Batch {item.batchNo} • Exp {item.expiry} • {item.storage}
                        </p>
                      </div>
                      <Package className="w-4 h-4 text-[var(--os-coral)] shrink-0" />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span
                          className={`text-sm font-extrabold ${
                            isLow ? 'text-[#b91c1c]' : 'text-[#166534]'
                          }`}
                        >
                          {item.stock}{' '}
                          <span className="text-[10px] font-normal text-[var(--os-ink-soft)]">
                            {item.unit}
                          </span>
                        </span>
                        {isLow && (
                          <span className="ml-2 text-[9px] font-bold text-rose-400">
                            REORDER (&le;{item.reorderLevel})
                          </span>
                        )}
                      </div>
                      <div className="flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => adjustPharmacyStock(item.id, -10)}
                          className="px-2.5 py-1 rounded-lg bg-[var(--os-card-2)] text-xs font-bold text-[var(--os-ink)] border border-[var(--os-line)]"
                        >
                          -10
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustPharmacyStock(item.id, 50)}
                          className="px-2.5 py-1 rounded-lg bg-[var(--os-coral-soft)] text-xs font-bold text-[var(--os-coral)] border border-[var(--os-coral)]/30"
                        >
                          +50
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. INTERNATIONAL DENTAL FORMULARY & INTERACTIONS */}
        {tab === 'formulary' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {DENTAL_FORMULARY.map((f) => (
              <div key={f.drug} className="p-3.5 rounded-2xl glass-card space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[var(--os-coral)]">{f.drug}</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#dcfce7] text-[#166534] text-[9px] font-bold">
                    {f.pregnancy}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--os-ink)]">
                  <strong className="text-[var(--os-ink-soft)]">Adult:</strong> {f.adultDose}
                </p>
                <p className="text-[11px] text-[var(--os-ink)]">
                  <strong className="text-[var(--os-ink-soft)]">Pediatric:</strong> {f.pediatricDose} •{' '}
                  <strong className="text-[var(--os-ink-soft)]">Max:</strong> {f.maxDaily}
                </p>
                <p className="text-[10px] text-[#92400e] bg-[#fef3c7]/70 border border-[#f59e0b]/25 rounded-lg px-2 py-1">
                  <strong>Interactions:</strong> {f.interactions}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* 4. DISPENSING TALLY & STOCK ENTRY/EXIT AUDIT */}
        {tab === 'audit' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Left: Doctor Prescribed vs Pharmacy Dispensed Tally */}
            <div className="lg:col-span-7 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--os-coral)]">
                Doctor Prescribed vs Pharmacy Dispensed Tally ({dispenseAudit.length})
              </p>
              {dispenseAudit.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-[#fef3c7] text-[#92400e] font-mono text-[9px] font-bold">
                        {entry.dispatchNo}
                      </span>
                      <span className="text-xs font-bold text-[var(--os-ink)]">
                        {entry.medication} → {entry.patientName}
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-[var(--os-ink-soft)] mt-0.5">
                      Reg: {entry.regNo} • CID: {entry.cid} • Batch: {entry.batchNo} • Exp:{' '}
                      {entry.expiry}
                    </p>
                    <p className="text-[10px] text-[#166534]">
                      Rx: {entry.prescriber} | Disp: {entry.pharmacist} • {entry.mealInstruction}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setStickerData({
                          dispatchNo: entry.dispatchNo,
                          regNo: entry.regNo,
                          cid: entry.cid,
                          patientName: entry.patientName,
                          medication: entry.medication,
                          dosage: entry.dosageTiming,
                          duration: entry.dispensedQty,
                          batchNo: entry.batchNo,
                          expiry: entry.expiry,
                          prescriber: entry.prescriber,
                          pharmacist: entry.pharmacist,
                          timestamp: entry.timestamp,
                          defaultMeal: entry.mealInstruction,
                        })
                      }
                      className="px-2.5 py-1.5 rounded-xl gemini-gold-btn font-bold text-[10px] flex items-center gap-1"
                    >
                      <Printer className="w-3 h-3" />
                      Sticker
                    </button>
                    <span className="text-[10px] font-mono text-[var(--os-ink-soft)]">{entry.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Stock Entry (IN) & Exit (OUT) Ledger */}
            <div className="lg:col-span-5 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#166534]">
                Stock Entry (IN) & Exit (OUT) Ledger ({stockLedger.length})
              </p>
              {stockLedger.map((sl) => (
                <div
                  key={sl.id}
                  className="p-2.5 rounded-2xl glass-card flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                          sl.type === 'IN'
                            ? 'bg-[#dcfce7] text-[#166534]'
                            : 'bg-[#fee2e2] text-[#991b1b]'
                        }`}
                      >
                        {sl.type === 'IN' ? `+${sl.qty} IN` : `-${sl.qty} OUT`}
                      </span>
                      <span className="text-xs font-bold text-[var(--os-ink)] truncate">
                        {sl.medicineName}
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-[var(--os-ink-soft)] mt-0.5">
                      Batch: {sl.batchNo} • Exp: {sl.expiry}
                      {sl.dispatchNo ? ` • ${sl.dispatchNo}` : ''}
                    </p>
                    <p className="text-[9px] text-[var(--os-ink-soft)]">By: {sl.actor}</p>
                  </div>
                  <span className="text-[9px] font-mono text-[var(--os-ink-soft)] shrink-0">
                    {sl.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 5. HOSPITAL PHARMACY REPORTS (FREE-OF-COST DISPENSING, STOCK IN/OUT, EXPIRY & REORDER) */}
        {tab === 'reports' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div>
                <h2 className="text-sm font-extrabold text-[var(--os-ink)]">
                  Hospital Pharmacy Audit &amp; Inventory Reports
                </h2>
                <p className="text-[11px] text-[var(--os-ink-soft)]">
                  Free-of-Cost Public &amp; RBA Dispensing • Stock IN/OUT Reconciliation • FEFO Expiry
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-xl gemini-gold-btn font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print Pharmacy Report
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-[var(--os-ink-soft)]">Total Dispensed</p>
                <p className="text-xl font-extrabold text-[#166534]">{dispenseAudit.length}</p>
              </div>
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-[var(--os-ink-soft)]">Stock IN (Units)</p>
                <p className="text-xl font-extrabold text-[var(--os-coral)]">+{totalStockIn}</p>
              </div>
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-[var(--os-ink-soft)]">Stock OUT (Units)</p>
                <p className="text-xl font-extrabold text-[#92400e]">-{totalStockOut}</p>
              </div>
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-[var(--os-ink-soft)]">Low / Near Expiry</p>
                <p className="text-xl font-extrabold text-[#b91c1c]">
                  {lowStockCount} / {nearExpiryItems.length}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl glass-card space-y-2">
                <p className="text-xs font-bold text-[#92400e]">
                  Low-Stock Reorder Register ({lowStockCount})
                </p>
                {lowStockCount === 0 ? (
                  <p className="text-xs text-[var(--os-ink-soft)]">All formulary items above reorder level.</p>
                ) : (
                  pharmacy
                    .filter((i) => i.stock <= i.reorderLevel)
                    .map((i) => (
                      <div
                        key={i.id}
                        className="p-2.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-[var(--os-ink)]">{i.name}</p>
                          <p className="text-[10px] text-[var(--os-ink-soft)]">
                            Batch: {i.batchNo} • Reorder ≤ {i.reorderLevel}
                          </p>
                        </div>
                        <span className="font-extrabold text-[#b91c1c]">{i.stock} left</span>
                      </div>
                    ))
                )}
              </div>

              <div className="p-3.5 rounded-2xl glass-card space-y-2">
                <p className="text-xs font-bold text-[#991b1b]">
                  Near-Expiry FEFO Watch ({nearExpiryItems.length})
                </p>
                {nearExpiryItems.length === 0 ? (
                  <p className="text-xs text-[var(--os-ink-soft)]">No batches expiring before 2027-06.</p>
                ) : (
                  nearExpiryItems.map((i) => (
                    <div
                      key={i.id}
                      className="p-2.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-[var(--os-ink)]">{i.name}</p>
                        <p className="text-[10px] text-[var(--os-ink-soft)]">Batch: {i.batchNo}</p>
                      </div>
                      <span className="font-mono font-bold text-[#92400e]">EXP {i.expiry}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Medicine Modal */}
      <BottomSheet
        open={addMedOpen}
        onClose={() => setAddMedOpen(false)}
        title="Add Formulary Medication"
        subtitle="FEFO Batch & Stock Registration"
      >
        <form onSubmit={handleAddMedicine} className="space-y-2.5">
          <input
            type="text"
            required
            value={medName}
            onChange={(e) => setMedName(e.target.value)}
            placeholder="Medication Name (e.g. Paracetamol 500mg)"
            className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
          />
          <input
            type="text"
            value={medGeneric}
            onChange={(e) => setMedGeneric(e.target.value)}
            placeholder="Generic Name (e.g. Acetaminophen)"
            className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={medCategory}
              onChange={(e) => setMedCategory(e.target.value as PharmacyItem['category'])}
              className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            >
              <option value="Antibiotic">Antibiotic</option>
              <option value="Analgesic">Analgesic</option>
              <option value="Antiseptic">Antiseptic</option>
              <option value="Anesthetic">Anesthetic</option>
              <option value="Supplement">Supplement</option>
            </select>
            <input
              type="text"
              value={medStrength}
              onChange={(e) => setMedStrength(e.target.value)}
              placeholder="Strength"
              className="px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              value={medStock}
              onChange={(e) => setMedStock(e.target.value)}
              placeholder="Qty"
              className="px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            />
            <input
              type="text"
              value={medBatch}
              onChange={(e) => setMedBatch(e.target.value)}
              placeholder="Batch #"
              className="px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            />
            <input
              type="text"
              value={medExpiry}
              onChange={(e) => setMedExpiry(e.target.value)}
              placeholder="YYYY-MM"
              className="px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl gemini-btn font-bold text-xs"
          >
            Add to Pharmacy Inventory
          </button>
        </form>
      </BottomSheet>

      {/* Wide Rx & Dispense Modal (Opened on Table Row Click) */}
      <BottomSheet
        open={Boolean(activeRxRow)}
        onClose={() => setSelectedRxKey(null)}
        wide
        title={activeRxRow ? activeRxRow.rx.medication : ''}
        subtitle={
          activeRxRow
            ? `${activeRxRow.patient.rank ? `${activeRxRow.patient.rank} ` : ''}${activeRxRow.patient.name} • CID ${activeRxRow.patient.cid} • ${activeRxRow.department}`
            : ''
        }
      >
        {activeRxRow && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">Date</p>
                <p className="font-mono font-bold text-[var(--os-ink)]">{activeRxRow.rx.date}</p>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">Department</p>
                <p className="font-bold text-[var(--os-coral)]">{activeRxRow.department}</p>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">Prescribed By</p>
                <p className="font-bold text-[var(--os-ink)]">{activeRxRow.rx.prescriber}</p>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">FEFO Batch / Exp</p>
                <p className="font-mono font-bold text-[var(--os-pharmacy-green)]">
                  {activeRxRow.matchedStock?.batchNo ?? 'RBA-26A'} ·{' '}
                  {activeRxRow.matchedStock?.expiry ?? '2027-12'}
                </p>
              </div>
            </div>

            {getWarningsForPatient(activeRxRow.patient, activeRxRow.rx.medication).map((w) => (
              <div
                key={w}
                className="p-3 rounded-xl bg-[#fde8e6] border border-[var(--os-bad)]/40 text-xs text-[var(--os-bad)] font-extrabold flex items-start gap-2 leading-snug"
              >
                <ShieldAlert className="w-4 h-4 text-[var(--os-bad)] shrink-0 mt-0.5" />
                {w}
              </div>
            ))}

            <div className="p-3 rounded-2xl bg-[var(--os-tile-3)] border border-[var(--os-line)] space-y-1 text-xs">
              <p className="font-bold text-[var(--os-warn)]">
                {activeRxRow.rx.dosage} · {activeRxRow.rx.frequency} · {activeRxRow.rx.duration}
              </p>
              <p className="text-[var(--os-ink-2)]">{activeRxRow.rx.instructions}</p>
            </div>

            {/* Vialo 3-Rights Pharmacist Check */}
            <div className="p-2.5 rounded-xl bg-[#f0fdf4] border border-[#22c55e]/30 flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#166534]">
              <span>✓ Right Medicine: {activeRxRow.rx.medication}</span>
              <span>✓ Right Dose: {activeRxRow.rx.dosage}</span>
              <span>✓ Right Patient: {activeRxRow.patient.name}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => openStickerForRow(activeRxRow.patient, activeRxRow.rx)}
                className="px-4 py-2.5 rounded-xl gemini-gold-btn font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Tag className="w-4 h-4" />
                Print TVS Medicine Sticker
              </button>
              {!activeRxRow.rx.dispensed && (
                <button
                  type="button"
                  disabled={!fiveRights}
                  onClick={() => {
                    dispensePrescription(
                      activeRxRow.patient.id,
                      activeRxRow.rx.id,
                      'Hav. Sangay Dorji'
                    );
                    setToast(`Dispensed ${activeRxRow.rx.medication} (Free of Cost)`);
                    setTimeout(() => setToast(null), 2600);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#1a5c3a] disabled:opacity-40 text-white font-bold text-xs cursor-pointer"
                >
                  Dispense (Free of Cost)
                </button>
              )}
              <button
                type="button"
                onClick={() => setPrintOpen(true)}
                className="px-3 py-2.5 rounded-xl glass-card border border-[var(--os-line)] text-xs font-bold text-[var(--os-ink)] flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print A4 Rx
              </button>
              <a
                href={buildWhatsAppUrl(
                  activeRxRow.patient.phone,
                  `Hello ${activeRxRow.patient.name}, your medicine from RBA Pharmacy: ${activeRxRow.rx.medication} (${activeRxRow.rx.dosage}, ${activeRxRow.rx.frequency} x ${activeRxRow.rx.duration})`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2.5 rounded-xl bg-[var(--os-tile-2)] border border-[var(--os-good)]/30 text-[var(--os-good)] font-bold text-xs flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp Guide
              </a>
            </div>
          </div>
        )}
      </BottomSheet>

      {activePatient && (
        <PrintCenterSheet
          open={printOpen}
          onClose={() => setPrintOpen(false)}
          patient={activePatient}
          initialDoc="rx"
        />
      )}

      <TvsStickerSheet
        open={Boolean(stickerData)}
        onClose={() => setStickerData(null)}
        data={stickerData}
      />

      {tab === 'reports' &&
        !stickerData &&
        !printOpen &&
        createPortal(
          <div className="print-only-root">
            <div className="bg-white text-black p-6 font-sans text-xs space-y-4">
              <div className="border-b-2 border-black pb-2 flex justify-between items-end">
                <div>
                  <p className="font-black text-base">ROYAL BHUTAN ARMY DENTAL HOSPITAL — PHARMACY REPORT</p>
                  <p className="text-[11px]">Thimphu • Free-of-Cost Dispensing &amp; FEFO Stock Reconciliation</p>
                </div>
                <p className="font-mono text-[10px]">
                  {dispenseAudit[0]?.timestamp ?? 'Daily Audit'}
                </p>
              </div>
              <div className="grid grid-cols-4 gap-3 border border-black p-2 text-center">
                <div><strong>Dispensed:</strong> {dispenseAudit.length}</div>
                <div><strong>Stock IN:</strong> +{totalStockIn}</div>
                <div><strong>Stock OUT:</strong> -{totalStockOut}</div>
                <div><strong>Low Stock:</strong> {lowStockCount}</div>
              </div>
              <div>
                <p className="font-bold uppercase text-[11px] mb-1">Current FEFO Inventory</p>
                <table className="w-full border-collapse border border-black text-[10px]">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border border-black p-1 text-left">Medication</th>
                      <th className="border border-black p-1 text-left">Batch</th>
                      <th className="border border-black p-1 text-left">Expiry</th>
                      <th className="border border-black p-1 text-right">Stock</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pharmacy.map((p) => (
                      <tr key={p.id}>
                        <td className="border border-black p-1">{p.name}</td>
                        <td className="border border-black p-1 font-mono">{p.batchNo}</td>
                        <td className="border border-black p-1 font-mono">{p.expiry}</td>
                        <td className="border border-black p-1 text-right font-bold">{p.stock}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
