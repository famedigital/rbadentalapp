import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Package,
  Pill,
  Plus,
  Printer,
  Search,
  ShieldAlert,
  Tag,
  UserCheck,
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

  const [tab, setTab] = useState<'dispense' | 'inventory' | 'formulary' | 'audit' | 'reports'>('dispense');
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

  const getClinicalWarnings = (med: string): string[] => {
    if (!activePatient) return [];
    const warnings: string[] = [];
    const lowerMed = med.toLowerCase();
    const allergies = activePatient.allergies.map((a) => a.toLowerCase());
    const conditions = activePatient.systemicConditions.map((c) => c.toLowerCase());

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

  const handleDispense = (rxId: string, medNameToDispense: string) => {
    dispensePrescription(activePatient.id, rxId, 'Hav. Sangay Dorji');
    setToast(`Dispensed ${medNameToDispense} & logged to Audit`);
    setTimeout(() => setToast(null), 2600);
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
      <div className="shrink-0 glass-panel border-x-0 border-t-0 px-3 lg:px-4 pt-2 pb-2 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h1 className="text-sm lg:text-base font-extrabold gemini-text">
              RBA Dental Pharmacy & Clinical Formulary
            </h1>
            <p className="text-[11px] text-slate-400">
              WHO / ASHP Standards • CID & Phone Dispensing • FEFO Inventory
            </p>
          </div>
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'dispense', label: 'Dispense & Stickers', icon: Pill },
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
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 shrink-0 border transition ${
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

        {tab === 'dispense' && (
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={lookup}
              onChange={(e) => setLookup(e.target.value)}
              placeholder="Lookup Patient by Bhutan CID, Phone No., Service No., or Name..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
            />
          </div>
        )}
      </div>

      {toast && (
        <div className="mx-4 lg:mx-6 mt-2.5 px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs font-semibold text-emerald-200 flex items-center gap-2 shrink-0">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          {toast}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3 lg:px-4 py-2 space-y-2.5 no-scrollbar">
        {/* 1. DISPENSE & CLINICAL SAFETY */}
        {tab === 'dispense' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
            {/* Left: Matched Patients */}
            <div className="lg:col-span-4 space-y-2">
              <p className="text-[10px] font-bold uppercase text-slate-400">
                Patient Verification ({matchedPatients.length})
              </p>
              {matchedPatients.map((p) => {
                const selected = p.id === activePatient?.id;
                const pendingCount = p.prescriptions.filter((r) => !r.dispensed).length;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPatientId(p.id)}
                    className={`w-full p-2.5 rounded-2xl border text-left transition ${
                      selected
                        ? 'glass-card-glow border-sky-400/50'
                        : 'glass-card border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-100 truncate">
                        {p.rank ? `${p.rank} ` : ''}
                        {p.name}
                      </span>
                      {pendingCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold shrink-0">
                          {pendingCount} Pending
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                      CID: {p.cid} • {p.phone}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right: Safety Checks, 5-Rights & Prescriptions */}
            {activePatient && (
              <div className="lg:col-span-8 space-y-2.5">
                <div className="p-3.5 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-sky-300" />
                      {activePatient.rank ? `${activePatient.rank} ` : ''}
                      {activePatient.name}{' '}
                      <span className="px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 text-[9px]">
                        {activePatient.category ?? 'RBA'}
                      </span>
                    </p>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                      CID: {activePatient.cid} • {activePatient.phone}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      type="button"
                      onClick={() => {
                        const firstRx = activePatient.prescriptions[0];
                        const matchedStock = pharmacy[0];
                        setStickerData({
                          dispatchNo: `DSP-${Date.now().toString().slice(-5)}`,
                          regNo:
                            activePatient.serviceNo === 'PUBLIC'
                              ? `CID-${activePatient.cid.slice(-5)}`
                              : activePatient.serviceNo,
                          cid: activePatient.cid,
                          patientName: `${activePatient.rank ? `${activePatient.rank} ` : ''}${activePatient.name}`,
                          medication: firstRx?.medication ?? matchedStock?.name ?? 'Amoxicillin 500mg',
                          dosage: firstRx?.dosage ?? '500mg PO',
                          duration: firstRx?.duration ?? '5 Days',
                          batchNo: matchedStock?.batchNo ?? 'RBA-26A',
                          expiry: matchedStock?.expiry ?? '2027-12',
                          prescriber: firstRx?.prescriber ?? 'Maj. Jigme Singye',
                          pharmacist: 'Hav. Sangay Dorji',
                          timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
                          defaultMeal: 'After Meal',
                        });
                      }}
                      className="px-3 py-1.5 rounded-xl gemini-btn font-bold text-xs flex items-center gap-1.5 shrink-0 active:scale-95 cursor-pointer"
                    >
                      <Tag className="w-3.5 h-3.5" />
                      TVS Sticker
                    </button>
                    <a
                      href={buildWhatsAppUrl(
                        activePatient.phone,
                        `Hello ${activePatient.name}, your dental medicines from RBA Dental Pharmacy:\n` +
                          activePatient.prescriptions
                            .map((r) => `• ${r.medication}: ${r.dosage}, ${r.frequency} x ${r.duration} (${r.instructions})`)
                            .join('\n')
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 font-bold text-xs flex items-center gap-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WA Guide
                    </a>
                    <button
                      type="button"
                      onClick={() => setPrintOpen(true)}
                      className="px-3 py-1.5 rounded-xl gemini-gold-btn font-bold text-xs flex items-center gap-1.5 shrink-0 active:scale-95 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      Print Rx
                    </button>
                  </div>
                </div>

                {/* Allergy & Systemic Safety Banner */}
                {(activePatient.allergies.length > 0 ||
                  activePatient.systemicConditions.length > 0) && (
                  <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 flex items-center gap-2 text-xs text-rose-200 font-semibold">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>
                      SAFETY ALERT:{' '}
                      {activePatient.allergies.length > 0 &&
                        `Allergy (${activePatient.allergies.join(', ')})`}
                      {activePatient.allergies.length > 0 &&
                        activePatient.systemicConditions.length > 0 &&
                        ' • '}
                      {activePatient.systemicConditions.join(', ')}
                    </span>
                  </div>
                )}

                {/* 5-Rights Verification */}
                <label className="flex items-center gap-2 px-3 py-2 rounded-xl glass-card text-[11px] text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={fiveRights}
                    onChange={(e) => setFiveRights(e.target.checked)}
                    className="accent-sky-400"
                  />
                  <span>
                    <strong>5-Rights Verified:</strong> Right Patient (CID), Right Drug, Right Dose,
                    Right Route & Counseling Completed
                  </span>
                </label>

                {activePatient.prescriptions.length === 0 ? (
                  <div className="text-center py-8 glass-card rounded-2xl">
                    <Pill className="w-7 h-7 text-slate-500 mx-auto mb-1.5" />
                    <p className="text-xs text-slate-300 font-semibold">
                      No prescriptions on file
                    </p>
                  </div>
                ) : (
                  activePatient.prescriptions.map((rx) => {
                    const warnings = getClinicalWarnings(rx.medication);
                    return (
                      <div
                        key={rx.id}
                        className="p-3.5 rounded-2xl glass-card space-y-2"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-slate-100">
                                {rx.medication}
                              </span>
                              {rx.dispensed && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                                  Dispensed
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-amber-300 mt-0.5">
                              {rx.dosage} • {rx.frequency} • {rx.duration}
                            </p>
                            <p className="text-[10px] text-slate-400">{rx.instructions}</p>
                            <p className="text-[9px] text-slate-500 mt-0.5">
                              Prescribed by {rx.prescriber} ({rx.date})
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                const matchedStock = pharmacy.find((ph) =>
                                  rx.medication
                                    .toLowerCase()
                                    .includes(ph.name.split(' ')[0].toLowerCase())
                                );
                                const matchedAudit = dispenseAudit.find(
                                  (a) =>
                                    a.patientId === activePatient.id &&
                                    a.medication === rx.medication
                                );
                                setStickerData({
                                  dispatchNo:
                                    matchedAudit?.dispatchNo ??
                                    `DSP-PRE-${rx.id.slice(-4).toUpperCase()}`,
                                  regNo:
                                    activePatient.serviceNo === 'PUBLIC'
                                      ? `CID-${activePatient.cid.slice(-5)}`
                                      : activePatient.serviceNo,
                                  cid: activePatient.cid,
                                  patientName: `${activePatient.rank ? `${activePatient.rank} ` : ''}${activePatient.name}`,
                                  medication: rx.medication,
                                  dosage: rx.dosage,
                                  duration: rx.duration,
                                  batchNo: matchedStock?.batchNo ?? 'RBA-26A',
                                  expiry: matchedStock?.expiry ?? '2027-12',
                                  prescriber: rx.prescriber,
                                  pharmacist: rx.dispensedBy ?? 'Hav. Sangay Dorji',
                                  timestamp:
                                    rx.dispensedAt ?? new Date().toISOString().slice(0, 16).replace('T', ' '),
                                  defaultMeal: rx.instructions.toLowerCase().includes('before')
                                    ? 'Before Meal'
                                    : 'After Meal',
                                });
                              }}
                              className="px-2.5 py-2 rounded-xl gemini-gold-btn font-bold text-[11px] flex items-center gap-1 active:scale-95"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              Sticker
                            </button>

                            {!rx.dispensed ? (
                              <button
                                type="button"
                                disabled={!fiveRights}
                                onClick={() => handleDispense(rx.id, rx.medication)}
                                className="px-3.5 py-2 rounded-xl bg-emerald-500 disabled:opacity-40 text-slate-950 font-bold text-xs shrink-0 active:scale-95"
                              >
                                Dispense
                              </button>
                            ) : (
                              <span className="text-[10px] font-mono text-emerald-300 shrink-0">
                                {rx.dispensedAt}
                              </span>
                            )}
                          </div>
                        </div>

                        {warnings.map((w) => (
                          <div
                            key={w}
                            className="px-2.5 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/35 text-[10px] text-rose-200 font-bold flex items-center gap-1.5"
                          >
                            <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                            {w}
                          </div>
                        ))}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. FEFO & CONTROLLED INVENTORY */}
        {tab === 'inventory' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-300">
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
                          <p className="text-xs font-bold text-slate-100">{item.name}</p>
                          {item.controlled && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[8px] font-bold uppercase">
                              Controlled
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400">
                          {item.genericName} • {item.dosageForm}
                        </p>
                        <p className="text-[10px] font-mono text-slate-400">
                          Batch {item.batchNo} • Exp {item.expiry} • {item.storage}
                        </p>
                      </div>
                      <Package className="w-4 h-4 text-sky-300 shrink-0" />
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <div>
                        <span
                          className={`text-sm font-extrabold ${
                            isLow ? 'text-rose-400' : 'text-emerald-300'
                          }`}
                        >
                          {item.stock}{' '}
                          <span className="text-[10px] font-normal text-slate-400">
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
                          className="px-2.5 py-1 rounded-lg bg-white/8 text-xs font-bold text-slate-200 border border-white/10"
                        >
                          -10
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustPharmacyStock(item.id, 50)}
                          className="px-2.5 py-1 rounded-lg bg-sky-500/20 text-xs font-bold text-sky-300 border border-sky-400/30"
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
                  <span className="text-xs font-extrabold text-sky-300">{f.drug}</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[9px] font-bold">
                    {f.pregnancy}
                  </span>
                </div>
                <p className="text-[11px] text-slate-200">
                  <strong className="text-slate-400">Adult:</strong> {f.adultDose}
                </p>
                <p className="text-[11px] text-slate-200">
                  <strong className="text-slate-400">Pediatric:</strong> {f.pediatricDose} •{' '}
                  <strong className="text-slate-400">Max:</strong> {f.maxDaily}
                </p>
                <p className="text-[10px] text-amber-300 bg-amber-500/10 border border-amber-500/20 rounded-lg px-2 py-1">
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
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                Doctor Prescribed vs Pharmacy Dispensed Tally ({dispenseAudit.length})
              </p>
              {dispenseAudit.map((entry) => (
                <div
                  key={entry.id}
                  className="p-3 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[9px] font-bold">
                        {entry.dispatchNo}
                      </span>
                      <span className="text-xs font-bold text-slate-100">
                        {entry.medication} → {entry.patientName}
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                      Reg: {entry.regNo} • CID: {entry.cid} • Batch: {entry.batchNo} • Exp:{' '}
                      {entry.expiry}
                    </p>
                    <p className="text-[10px] text-emerald-300">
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
                    <span className="text-[10px] font-mono text-slate-500">{entry.timestamp}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Stock Entry (IN) & Exit (OUT) Ledger */}
            <div className="lg:col-span-5 space-y-2">
              <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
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
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-rose-500/20 text-rose-300'
                        }`}
                      >
                        {sl.type === 'IN' ? `+${sl.qty} IN` : `-${sl.qty} OUT`}
                      </span>
                      <span className="text-xs font-bold text-slate-100 truncate">
                        {sl.medicineName}
                      </span>
                    </div>
                    <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                      Batch: {sl.batchNo} • Exp: {sl.expiry}
                      {sl.dispatchNo ? ` • ${sl.dispatchNo}` : ''}
                    </p>
                    <p className="text-[9px] text-slate-500">By: {sl.actor}</p>
                  </div>
                  <span className="text-[9px] font-mono text-slate-500 shrink-0">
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
                <h2 className="text-sm font-extrabold text-white">
                  Hospital Pharmacy Audit &amp; Inventory Reports
                </h2>
                <p className="text-[11px] text-slate-400">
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
                <p className="text-[10px] uppercase text-slate-400">Total Dispensed</p>
                <p className="text-xl font-extrabold text-emerald-300">{dispenseAudit.length}</p>
              </div>
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-slate-400">Stock IN (Units)</p>
                <p className="text-xl font-extrabold text-sky-300">+{totalStockIn}</p>
              </div>
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-slate-400">Stock OUT (Units)</p>
                <p className="text-xl font-extrabold text-amber-300">-{totalStockOut}</p>
              </div>
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-slate-400">Low / Near Expiry</p>
                <p className="text-xl font-extrabold text-rose-400">
                  {lowStockCount} / {nearExpiryItems.length}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl glass-card space-y-2">
                <p className="text-xs font-bold text-amber-300">
                  Low-Stock Reorder Register ({lowStockCount})
                </p>
                {lowStockCount === 0 ? (
                  <p className="text-xs text-slate-400">All formulary items above reorder level.</p>
                ) : (
                  pharmacy
                    .filter((i) => i.stock <= i.reorderLevel)
                    .map((i) => (
                      <div
                        key={i.id}
                        className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-bold text-white">{i.name}</p>
                          <p className="text-[10px] text-slate-400">
                            Batch: {i.batchNo} • Reorder ≤ {i.reorderLevel}
                          </p>
                        </div>
                        <span className="font-extrabold text-rose-400">{i.stock} left</span>
                      </div>
                    ))
                )}
              </div>

              <div className="p-3.5 rounded-2xl glass-card space-y-2">
                <p className="text-xs font-bold text-rose-300">
                  Near-Expiry FEFO Watch ({nearExpiryItems.length})
                </p>
                {nearExpiryItems.length === 0 ? (
                  <p className="text-xs text-slate-400">No batches expiring before 2027-06.</p>
                ) : (
                  nearExpiryItems.map((i) => (
                    <div
                      key={i.id}
                      className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold text-white">{i.name}</p>
                        <p className="text-[10px] text-slate-400">Batch: {i.batchNo}</p>
                      </div>
                      <span className="font-mono font-bold text-amber-300">EXP {i.expiry}</span>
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
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
          />
          <input
            type="text"
            value={medGeneric}
            onChange={(e) => setMedGeneric(e.target.value)}
            placeholder="Generic Name (e.g. Acetaminophen)"
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
          />
          <div className="grid grid-cols-2 gap-2">
            <select
              value={medCategory}
              onChange={(e) => setMedCategory(e.target.value as PharmacyItem['category'])}
              className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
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
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              value={medStock}
              onChange={(e) => setMedStock(e.target.value)}
              placeholder="Qty"
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
            />
            <input
              type="text"
              value={medBatch}
              onChange={(e) => setMedBatch(e.target.value)}
              placeholder="Batch #"
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
            />
            <input
              type="text"
              value={medExpiry}
              onChange={(e) => setMedExpiry(e.target.value)}
              placeholder="YYYY-MM"
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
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
