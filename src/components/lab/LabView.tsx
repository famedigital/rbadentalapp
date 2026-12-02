import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  CheckCircle2,
  FileText,
  FlaskConical,
  Plus,
  Printer,
  Send,
  Tag,
  TestTube,
  X,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { BottomSheet } from '../layout/BottomSheet';
import { LabReportModal } from './LabReportModal';
import type { LabOrder, LabReading } from '../../types/dental';

const LAB_TEST_CATALOG = [
  'Complete Blood Count (CBC)',
  'Fasting Blood Glucose',
  'HbA1c (Glycemic)',
  'Renal Function (RFT)',
  'Liver Function (LFT)',
  'Coagulation Profile (PT/INR)',
  'Lipid Profile',
  'Urinalysis',
  'Wound / Pus Culture & Sensitivity',
];

function buildDefaultReadings(tests: string[]): LabReading[] {
  const rows: LabReading[] = [];
  const joined = tests.join(' ').toLowerCase();
  if (joined.includes('cbc') || joined.includes('blood count')) {
    rows.push(
      { parameter: 'Hemoglobin (Hb)', value: '14.0', unit: 'g/dL', normalRange: '13.5–17.5', flag: 'Normal' },
      { parameter: 'WBC Count', value: '8.2', unit: '×10⁹/L', normalRange: '4.5–11.0', flag: 'Normal' },
      { parameter: 'Platelets', value: '240', unit: '×10⁹/L', normalRange: '150–400', flag: 'Normal' }
    );
  }
  if (joined.includes('glucose') || joined.includes('hba1c')) {
    rows.push({ parameter: 'Fasting Glucose', value: '5.4', unit: 'mmol/L', normalRange: '3.9–5.6', flag: 'Normal' });
  }
  if (joined.includes('rft') || joined.includes('renal')) {
    rows.push(
      { parameter: 'Serum Creatinine', value: '0.9', unit: 'mg/dL', normalRange: '0.7–1.3', flag: 'Normal' },
      { parameter: 'eGFR', value: '94', unit: 'mL/min', normalRange: '>90', flag: 'Normal' }
    );
  }
  if (joined.includes('coagulation') || joined.includes('inr')) {
    rows.push({ parameter: 'INR', value: '1.0', unit: 'ratio', normalRange: '0.8–1.2', flag: 'Normal' });
  }
  if (rows.length === 0) {
    rows.push({
      parameter: tests[0] ?? 'Primary Assay',
      value: '',
      unit: 'units',
      normalRange: 'Negative / Normal',
      flag: 'Normal',
    });
  }
  return rows;
}

export const LabView: React.FC = () => {
  const patients = useDentalStore((s) => s.patients);
  const labOrders = useDentalStore((s) => s.labOrders);
  const activeSpecialist = useDentalStore((s) => s.activeSpecialist);
  const selectedDepartment = useDentalStore((s) => s.selectedDepartment);
  const orderLabTests = useDentalStore((s) => s.orderLabTests);
  const collectLabSample = useDentalStore((s) => s.collectLabSample);
  const submitLabResults = useDentalStore((s) => s.submitLabResults);

  const [filter, setFilter] = useState<'all' | LabOrder['status']>('all');
  const [orderOpen, setOrderOpen] = useState(false);
  const [orderPatientId, setOrderPatientId] = useState(patients[0]?.id ?? '');
  const [selectedTests, setSelectedTests] = useState<string[]>(['Complete Blood Count (CBC)']);
  const [sampleType, setSampleType] = useState<LabOrder['sampleType']>('Whole Blood (EDTA)');
  const [priority, setPriority] = useState<LabOrder['priority']>('Routine');
  const [toast, setToast] = useState<string | null>(null);

  const currentRole = useDentalStore((s) => s.currentRole);
  const [stickerOrder, setStickerOrder] = useState<LabOrder | null>(null);
  const [reportOrder, setReportOrder] = useState<LabOrder | null>(null);
  const [entryOrder, setEntryOrder] = useState<LabOrder | null>(null);
  const [readings, setReadings] = useState<LabReading[]>([]);
  const [labNotes, setLabNotes] = useState('');

  const visibleOrders = useMemo(() => {
    if (filter === 'all') return labOrders;
    return labOrders.filter((o) => o.status === filter);
  }, [labOrders, filter]);

  const counts = {
    ordered: labOrders.filter((o) => o.status === 'ordered').length,
    collected: labOrders.filter((o) => o.status === 'sample-collected').length,
    entered: labOrders.filter((o) => o.status === 'results-entered').length,
    verified: labOrders.filter((o) => o.status === 'doctor-verified').length,
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderPatientId || selectedTests.length === 0) return;
    const sampleId = orderLabTests({
      patientId: orderPatientId,
      orderedBy: activeSpecialist,
      department: selectedDepartment,
      tests: selectedTests,
      sampleType,
      priority,
    });
    setOrderOpen(false);
    setToast(`Digital Lab Order created (${sampleId}) — ready for Sample Sticker & Collection.`);
    setTimeout(() => setToast(null), 3000);
  };

  const openEntryModal = (order: LabOrder) => {
    setEntryOrder(order);
    setReadings(order.readings.length > 0 ? order.readings : buildDefaultReadings(order.tests));
    setLabNotes(order.labNotes ?? '');
  };

  const handleSaveResults = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryOrder) return;
    submitLabResults(entryOrder.id, readings, labNotes.trim());
    setEntryOrder(null);
    setToast(`Lab results sent directly to ${entryOrder.orderedBy} (zero paper queue).`);
    setTimeout(() => setToast(null), 3000);
  };

  const stickerPatient = stickerOrder
    ? patients.find((p) => p.id === stickerOrder.patientId)
    : null;

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="shrink-0 px-3.5 lg:px-5 py-2.5 border-b border-[var(--os-line)] bg-[var(--os-paper)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-[#1e3a5f] text-white flex items-center justify-center shrink-0">
            <FlaskConical className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-[var(--os-ink)] leading-tight">
              Central Diagnostics &amp; Lab
            </h1>
            <p className="text-[11px] text-[var(--os-ink-soft)]">
              Zero-paper digital orders · 1-click sample stickers · Direct report push to Doctor
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setOrderOpen(true)}
          className="px-3 py-1.5 rounded-full bg-[#1e3a5f] text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          Order Lab Test
        </button>
      </div>

      {toast && (
        <div className="mx-4 mt-2 px-3 py-2 rounded-xl bg-[#dcfce7] border border-[#22c55e]/40 text-xs font-semibold text-[#166534] flex items-center gap-2 shrink-0">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {toast}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3.5 lg:px-5 py-2.5 space-y-2.5 no-scrollbar">
        {/* Compact Status Filter Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
          {[
            { id: 'all' as const, label: 'All Orders', count: labOrders.length, cls: 'bg-[var(--os-panel)] text-[var(--os-ink)]' },
            { id: 'ordered' as const, label: 'Awaiting Sample', count: counts.ordered, cls: 'bg-[#fef3c7] text-[#92400e]' },
            { id: 'sample-collected' as const, label: 'In Processing', count: counts.collected, cls: 'bg-[#e0f2fe] text-[#075985]' },
            { id: 'results-entered' as const, label: 'Sent to Doctor', count: counts.entered, cls: 'bg-[#e0e7ff] text-[#3730a3]' },
            { id: 'doctor-verified' as const, label: 'Verified & Pushed', count: counts.verified, cls: 'bg-[#dcfce7] text-[#166534]' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl border text-left flex items-center justify-between cursor-pointer transition ${
                filter === f.id ? 'ring-2 ring-[var(--os-ink)]' : 'border-[var(--os-line)]'
              } ${f.cls}`}
            >
              <span className="text-[10px] font-bold uppercase">{f.label}</span>
              <span className="text-sm font-extrabold tabular-nums">{f.count}</span>
            </button>
          ))}
        </div>

        {/* Digital Lab Queue */}
        <div className="space-y-2">
          {visibleOrders.map((order) => {
            const pat = patients.find((p) => p.id === order.patientId);
            const statusBadge =
              order.status === 'ordered'
                ? 'bg-[#fef3c7] text-[#92400e]'
                : order.status === 'sample-collected'
                ? 'bg-[#e0f2fe] text-[#075985]'
                : order.status === 'results-entered'
                ? 'bg-[#e0e7ff] text-[#3730a3]'
                : 'bg-[#dcfce7] text-[#166534]';
            return (
              <div
                key={order.id}
                className="p-3.5 rounded-2xl glass-card flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 os-card-lift"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-[#1e3a5f] text-white font-mono text-[10px] font-bold">
                      {order.sampleId}
                    </span>
                    <span className="text-xs font-extrabold text-[var(--os-ink)]">
                      {pat ? `${pat.rank ? `${pat.rank} ` : ''}${pat.name}` : 'Patient'}
                    </span>
                    <span className="text-[10px] font-mono text-[var(--os-ink-soft)]">
                      CID: {pat?.cid ?? '—'} · {pat?.phone ?? ''}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${statusBadge}`}>
                      {order.status.replace('-', ' ')}
                    </span>
                    {order.priority === 'Urgent' && (
                      <span className="px-2 py-0.5 rounded-full bg-[#fee2e2] text-[#991b1b] text-[9px] font-extrabold">
                        URGENT
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-bold text-[#1e3a5f]">{order.tests.join(' • ')}</p>
                  <p className="text-[10px] text-[var(--os-ink-soft)]">
                    Sample: <strong>{order.sampleType}</strong> · Ordered by {order.orderedBy} ({order.department}) at {order.orderedAt}
                  </p>
                  {order.readings.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {order.readings.map((r) => (
                        <span
                          key={r.parameter}
                          className={`px-2 py-0.5 rounded-lg text-[10px] font-semibold border ${
                            r.flag === 'Normal'
                              ? 'bg-[#dcfce7]/60 text-[#166534] border-[#22c55e]/30'
                              : 'bg-[#fee2e2] text-[#991b1b] border-[#ef4444]/30'
                          }`}
                        >
                          {r.parameter}: <strong>{r.value}</strong> {r.unit} ({r.flag})
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                  <button
                    type="button"
                    onClick={() => setStickerOrder(order)}
                    className="px-2.5 py-1.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-[11px] font-bold text-[var(--os-ink)] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Tag className="w-3.5 h-3.5 text-[#92400e]" />
                    Sample Sticker
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportOrder(order)}
                    className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-[11px] font-bold text-[#1e3a5f] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Report / PDF
                  </button>
                  {order.status === 'ordered' && (
                    <button
                      type="button"
                      onClick={() => {
                        collectLabSample(order.id);
                        setToast(`Sample ${order.sampleId} collected.`);
                        setTimeout(() => setToast(null), 2200);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-[#075985] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <TestTube className="w-3.5 h-3.5" />
                      Collect Sample
                    </button>
                  )}
                  {order.status !== 'doctor-verified' && (
                    <button
                      type="button"
                      onClick={() => openEntryModal(order)}
                      className="px-3 py-1.5 rounded-xl bg-[#1e3a5f] text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {order.readings.length > 0 ? 'Edit Readings' : 'Enter Readings'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order New Lab Test Modal */}
      <BottomSheet
        open={orderOpen}
        onClose={() => setOrderOpen(false)}
        title="Order Digital Lab Test"
        subtitle="Eliminates paper requisitions & lab re-registration"
      >
        <form onSubmit={handleCreateOrder} className="space-y-3 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase text-[var(--os-ink-soft)] mb-1">
              Patient
            </label>
            <select
              value={orderPatientId}
              onChange={(e) => setOrderPatientId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.rank ? `${p.rank} ` : ''}{p.name} (CID {p.cid})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase text-[var(--os-ink-soft)] mb-1">
              Select Tests Required ({selectedTests.length})
            </label>
            <div className="flex flex-wrap gap-1.5">
              {LAB_TEST_CATALOG.map((test) => {
                const active = selectedTests.includes(test);
                return (
                  <button
                    key={test}
                    type="button"
                    onClick={() =>
                      setSelectedTests((prev) =>
                        prev.includes(test) ? prev.filter((t) => t !== test) : [...prev, test]
                      )
                    }
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                      active
                        ? 'bg-[#1e3a5f] text-white border-transparent'
                        : 'bg-[var(--os-card-2)] text-[var(--os-ink)] border-[var(--os-line)]'
                    }`}
                  >
                    {test}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-bold uppercase text-[var(--os-ink-soft)] mb-1">
                Sample Type
              </label>
              <select
                value={sampleType}
                onChange={(e) => setSampleType(e.target.value as LabOrder['sampleType'])}
                className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs"
              >
                <option value="Whole Blood (EDTA)">Whole Blood (EDTA)</option>
                <option value="Serum">Serum</option>
                <option value="Urine">Urine</option>
                <option value="Swab">Swab</option>
                <option value="Saliva / Tissue">Saliva / Tissue</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase text-[var(--os-ink-soft)] mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as LabOrder['priority'])}
                className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs"
              >
                <option value="Routine">Routine</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={selectedTests.length === 0}
            className="w-full py-2.5 rounded-xl bg-[#1e3a5f] disabled:opacity-40 text-white font-bold text-xs cursor-pointer"
          >
            Send Digital Order to Lab &amp; Generate Sample ID
          </button>
        </form>
      </BottomSheet>

      {/* Enter Lab Readings & Push to Doctor Modal */}
      <BottomSheet
        open={Boolean(entryOrder)}
        onClose={() => setEntryOrder(null)}
        wide
        title={entryOrder ? `Enter Lab Readings — ${entryOrder.sampleId}` : ''}
        subtitle={entryOrder ? `${entryOrder.tests.join(', ')} · Push directly to ${entryOrder.orderedBy}` : ''}
      >
        {entryOrder && (
          <form onSubmit={handleSaveResults} className="space-y-3 text-xs">
            <div className="space-y-2">
              {readings.map((r, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                  <input
                    type="text"
                    value={r.parameter}
                    onChange={(e) =>
                      setReadings((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, parameter: e.target.value } : row))
                      )
                    }
                    placeholder="Parameter"
                    className="col-span-4 px-2 py-1.5 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
                  />
                  <input
                    type="text"
                    required
                    value={r.value}
                    onChange={(e) =>
                      setReadings((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, value: e.target.value } : row))
                      )
                    }
                    placeholder="Value"
                    className="col-span-2 px-2 py-1.5 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] font-mono font-bold"
                  />
                  <input
                    type="text"
                    value={r.unit}
                    onChange={(e) =>
                      setReadings((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, unit: e.target.value } : row))
                      )
                    }
                    placeholder="Unit"
                    className="col-span-2 px-2 py-1.5 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
                  />
                  <input
                    type="text"
                    value={r.normalRange}
                    onChange={(e) =>
                      setReadings((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, normalRange: e.target.value } : row))
                      )
                    }
                    placeholder="Ref Range"
                    className="col-span-2 px-2 py-1.5 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)]"
                  />
                  <select
                    value={r.flag}
                    onChange={(e) =>
                      setReadings((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, flag: e.target.value as LabReading['flag'] } : row
                        )
                      )
                    }
                    className="col-span-2 px-1.5 py-1.5 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] font-bold"
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Low">Low</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setReadings((prev) => [
                  ...prev,
                  { parameter: '', value: '', unit: '', normalRange: '', flag: 'Normal' },
                ])
              }
              className="px-2.5 py-1 rounded-lg bg-[var(--os-card-2)] border border-[var(--os-line)] text-[11px] font-bold cursor-pointer"
            >
              + Add Parameter
            </button>

            <textarea
              rows={2}
              value={labNotes}
              onChange={(e) => setLabNotes(e.target.value)}
              placeholder="Lab technician findings & remarks..."
              className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs"
            />

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#166534] text-white font-bold text-xs cursor-pointer"
            >
              Submit Readings &amp; Send Report Directly to Doctor
            </button>
          </form>
        )}
      </BottomSheet>

      {/* Printable Sample Tube / Container Sticker */}
      {stickerOrder &&
        (() => {
          const sampleStickerCard = (
            <div className="w-full max-w-[280px] p-3 rounded-xl bg-white border-2 border-black text-black flex items-center justify-between gap-3">
              <div className="space-y-0.5 min-w-0 text-[11px]">
                <p className="font-mono font-extrabold text-xs">{stickerOrder.sampleId}</p>
                <p className="font-extrabold truncate">
                  {stickerPatient
                    ? `${stickerPatient.rank ? `${stickerPatient.rank} ` : ''}${stickerPatient.name}`
                    : 'Patient'}
                </p>
                <p className="font-mono text-[10px]">
                  CID: {stickerPatient?.cid ?? '—'} · {stickerOrder.sampleType}
                </p>
                <p className="text-[10px] font-semibold truncate">{stickerOrder.tests.join(', ')}</p>
                <p className="text-[9px] text-neutral-600">{stickerOrder.orderedAt}</p>
              </div>
              <QRCodeSVG
                value={`RBA-LAB|${stickerOrder.sampleId}|${stickerPatient?.cid ?? ''}|${stickerOrder.tests.join(',')}`}
                size={64}
              />
            </div>
          );

          return createPortal(
            <>
              <div className="fixed inset-0 z-[110] modal-backdrop flex items-center justify-center p-4">
                <div className="w-full max-w-sm modal-surface rounded-3xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[var(--os-ink)]">
                      Sample Tube Sticker (58×40mm)
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStickerOrder(null)}
                      className="p-1.5 rounded-xl hover:bg-[var(--os-card-2)] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex justify-center py-2 bg-[var(--os-card-2)] rounded-2xl border border-[var(--os-line)]">
                    {sampleStickerCard}
                  </div>

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="w-full py-2.5 rounded-xl bg-[#1e3a5f] text-white font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    Print Sample Sticker
                  </button>
                </div>
              </div>
              <div className="print-only-root">{sampleStickerCard}</div>
            </>,
            document.body
          );
        })()}

      <LabReportModal
        order={reportOrder}
        onClose={() => setReportOrder(null)}
        allowDoctorVerify={currentRole === 'doctor'}
      />
    </div>
  );
};
