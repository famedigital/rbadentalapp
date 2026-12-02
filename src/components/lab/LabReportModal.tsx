import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, FileText, Pill, Printer, X } from 'lucide-react';
import type { LabOrder } from '../../types/dental';
import { useDentalStore } from '../../store/useDentalStore';

interface LabReportModalProps {
  order: LabOrder | null;
  onClose: () => void;
  allowDoctorVerify?: boolean;
}

export const LabReportModal: React.FC<LabReportModalProps> = ({
  order,
  onClose,
  allowDoctorVerify = false,
}) => {
  const patients = useDentalStore((s) => s.patients);
  const hospitals = useDentalStore((s) => s.hospitals);
  const activeHospitalId = useDentalStore((s) => s.activeHospitalId);
  const activeSpecialist = useDentalStore((s) => s.activeSpecialist);
  const verifyLabAndSendToPharmacy = useDentalStore((s) => s.verifyLabAndSendToPharmacy);

  const [doctorNotes, setDoctorNotes] = useState(
    order?.doctorNotes ?? 'Reviewed lab findings — proceed with prescribed regimen.'
  );
  const [includeRx, setIncludeRx] = useState(true);
  const [medication, setMedication] = useState('Amoxicillin 500mg');
  const [dosage, setDosage] = useState('1 Capsule');
  const [frequency, setFrequency] = useState('TID (After meals)');
  const [duration, setDuration] = useState('5 Days');
  const [instructions, setInstructions] = useState('Complete full course. Follow up remotely if symptoms persist.');
  const [verifiedToast, setVerifiedToast] = useState(false);

  if (!order) return null;

  const patient = patients.find((p) => p.id === order.patientId);
  const hospital = hospitals.find((h) => h.id === activeHospitalId) ?? hospitals[0];

  const reportPaper = (
    <div className="bg-white text-black p-5 rounded-2xl border border-black/15 space-y-4 text-xs">
      {/* Hospital Report Header */}
      <div className="flex items-start justify-between gap-3 border-b-2 border-black pb-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-neutral-600">
            {hospital?.name ?? 'Royal Bhutan Army Medical & Dental'} ({hospital?.code ?? 'RBA'})
          </p>
          <h2 className="text-lg font-extrabold tracking-tight text-black">
            OFFICIAL DIAGNOSTIC LABORATORY REPORT
          </h2>
          <p className="text-[11px] text-neutral-700">
            Sample ID: <strong className="font-mono">{order.sampleId}</strong> · {order.sampleType} · Priority: {order.priority}
          </p>
        </div>
        <QRCodeSVG
          value={`RBA-LAB-RPT|${order.sampleId}|${patient?.cid ?? ''}|${order.status}`}
          size={58}
        />
      </div>

      {/* Patient & Order Metadata */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-xl bg-neutral-100 border border-neutral-200 text-[11px]">
        <div>
          <span className="text-[9px] uppercase font-bold text-neutral-500 block">Patient</span>
          <strong>{patient ? `${patient.rank ? `${patient.rank} ` : ''}${patient.name}` : 'Patient'}</strong>
        </div>
        <div>
          <span className="text-[9px] uppercase font-bold text-neutral-500 block">CID / Phone</span>
          <strong className="font-mono">{patient?.cid ?? '—'}</strong>
          <span className="block text-[10px] text-neutral-600">{patient?.phone}</span>
        </div>
        <div>
          <span className="text-[9px] uppercase font-bold text-neutral-500 block">Ordering Clinician</span>
          <strong>{order.orderedBy}</strong>
          <span className="block text-[10px] text-neutral-600">{order.department}</span>
        </div>
        <div>
          <span className="text-[9px] uppercase font-bold text-neutral-500 block">Timestamps</span>
          <span className="block text-[10px]">Ordered: {order.orderedAt}</span>
          <span className="block text-[10px]">Reported: {order.reportedAt ?? 'Pending'}</span>
        </div>
      </div>

      {/* Readings Table */}
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-600 mb-1.5">
          Test Panel: {order.tests.join(' • ')}
        </p>
        <table className="w-full text-left border-collapse border border-neutral-300 text-[11px]">
          <thead>
            <tr className="bg-neutral-100 border-b border-neutral-300">
              <th className="py-1.5 px-2.5 font-bold">Parameter</th>
              <th className="py-1.5 px-2.5 font-bold">Result</th>
              <th className="py-1.5 px-2.5 font-bold">Unit</th>
              <th className="py-1.5 px-2.5 font-bold">Reference Range</th>
              <th className="py-1.5 px-2.5 font-bold">Flag</th>
            </tr>
          </thead>
          <tbody>
            {order.readings.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-4 text-center text-neutral-500">
                  Sample pending analysis — readings not yet entered.
                </td>
              </tr>
            ) : (
              order.readings.map((r) => (
                <tr key={r.parameter} className="border-b border-neutral-200">
                  <td className="py-1.5 px-2.5 font-semibold">{r.parameter}</td>
                  <td className="py-1.5 px-2.5 font-mono font-extrabold">{r.value}</td>
                  <td className="py-1.5 px-2.5 text-neutral-600">{r.unit}</td>
                  <td className="py-1.5 px-2.5 font-mono text-neutral-600">{r.normalRange}</td>
                  <td className="py-1.5 px-2.5">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                        r.flag === 'Normal'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {r.flag}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Findings & Doctor Verification */}
      <div className="space-y-1.5 text-[11px]">
        {order.labNotes && (
          <div className="p-2.5 rounded-lg bg-neutral-50 border border-neutral-200">
            <strong className="text-neutral-700">Lab Technician Findings:</strong> {order.labNotes}
          </div>
        )}
        {order.doctorNotes && (
          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200">
            <strong className="text-emerald-900">Doctor Verification &amp; Plan:</strong> {order.doctorNotes}{' '}
            {order.verifiedAt && <span className="text-[10px] text-emerald-700">({order.verifiedAt})</span>}
          </div>
        )}
      </div>
    </div>
  );

  const handleVerifyAndPrescribe = (e: React.FormEvent) => {
    e.preventDefault();
    verifyLabAndSendToPharmacy(
      order.id,
      doctorNotes.trim(),
      includeRx && medication.trim()
        ? {
            medication: medication.trim(),
            dosage: dosage.trim(),
            frequency: frequency.trim(),
            duration: duration.trim(),
            instructions: instructions.trim(),
            prescriber: activeSpecialist,
          }
        : undefined
    );
    setVerifiedToast(true);
    setTimeout(() => {
      setVerifiedToast(false);
      onClose();
    }, 900);
  };

  return createPortal(
    <>
      <div className="fixed inset-0 z-[115] modal-backdrop flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
        <div className="w-full max-w-3xl modal-surface rounded-3xl p-4 sm:p-5 space-y-3 my-auto max-h-[92vh] overflow-y-auto">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#1e3a5f]" />
              <h3 className="text-sm font-extrabold text-[var(--os-ink)]">
                Lab Report &amp; Clinical Action — {order.sampleId}
              </h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 rounded-xl bg-[#1e3a5f] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save PDF
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl hover:bg-[var(--os-card-2)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {verifiedToast && (
            <div className="px-3 py-2 rounded-xl bg-[#dcfce7] border border-[#22c55e]/40 text-xs font-bold text-[#166534] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Report verified &amp; sent to Patient Portal + Pharmacy!
            </div>
          )}

          {reportPaper}

          {/* Doctor Verification + Write Medication Based on Report Findings */}
          {allowDoctorVerify && order.status === 'results-entered' && (
            <form
              onSubmit={handleVerifyAndPrescribe}
              className="p-3.5 rounded-2xl bg-[var(--os-card-2)] border border-[var(--os-line)] space-y-2.5 text-xs"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                  <Pill className="w-4 h-4 text-[#166534]" />
                  Doctor Review &amp; Prescribe (Push to Patient + Pharmacy)
                </p>
                <label className="flex items-center gap-1.5 text-[11px] font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeRx}
                    onChange={(e) => setIncludeRx(e.target.checked)}
                  />
                  Include Medication Rx
                </label>
              </div>

              <input
                type="text"
                required
                value={doctorNotes}
                onChange={(e) => setDoctorNotes(e.target.value)}
                placeholder="Doctor clinical assessment & instructions for patient..."
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
              />

              {includeRx && (
                <div className="space-y-2 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      required
                      value={medication}
                      onChange={(e) => setMedication(e.target.value)}
                      placeholder="Medication (e.g. Amoxicillin 500mg)"
                      className="sm:col-span-2 px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] font-semibold"
                    />
                    <input
                      type="text"
                      value={dosage}
                      onChange={(e) => setDosage(e.target.value)}
                      placeholder="Dosage (1 Cap)"
                      className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                    />
                    <input
                      type="text"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      placeholder="Duration (5 Days)"
                      className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value)}
                      placeholder="Frequency (TID After meals)"
                      className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                    />
                    <input
                      type="text"
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder="Patient instructions"
                      className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#166534] text-white font-bold text-xs cursor-pointer"
              >
                {includeRx
                  ? '✓ Verify Report & Send Medication to Patient + Pharmacy'
                  : '✓ Verify Report & Send to Patient Portal'}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="print-only-root">{reportPaper}</div>
    </>,
    document.body
  );
};

/** Full historical-to-present lab reports list for any Patient 360 view. */
export const PatientLabHistoryPanel: React.FC<{ patientId: string }> = ({ patientId }) => {
  const labOrders = useDentalStore((s) => s.labOrders);
  const currentRole = useDentalStore((s) => s.currentRole);
  const [selectedOrder, setSelectedOrder] = useState<LabOrder | null>(null);

  const patientLabs = labOrders
    .filter((o) => o.patientId === patientId)
    .sort((a, b) => b.orderedAt.localeCompare(a.orderedAt));

  return (
    <div className="space-y-2.5">
      {patientLabs.length === 0 ? (
        <p className="text-xs text-[var(--os-ink-soft)] text-center py-6">
          No laboratory orders or historical reports on file for this patient.
        </p>
      ) : (
        patientLabs.map((ord) => (
          <div
            key={ord.id}
            className="p-3 rounded-2xl glass-card space-y-1.5 border-l-2 border-l-[#1e3a5f]"
          >
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-[#1e3a5f] text-white font-mono text-[10px] font-bold">
                  {ord.sampleId}
                </span>
                <span className="text-xs font-extrabold text-[var(--os-ink)]">
                  {ord.tests.join(' • ')}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span
                  className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                    ord.status === 'doctor-verified'
                      ? 'bg-[#dcfce7] text-[#166534]'
                      : ord.status === 'results-entered'
                      ? 'bg-[#e0e7ff] text-[#3730a3]'
                      : 'bg-[#fef3c7] text-[#92400e]'
                  }`}
                >
                  {ord.status.replace('-', ' ')}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(ord)}
                  className="px-2.5 py-1 rounded-lg bg-[#1e3a5f] text-white text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <FileText className="w-3 h-3" />
                  Report / PDF
                </button>
              </div>
            </div>

            <p className="text-[10px] text-[var(--os-ink-soft)]">
              Ordered: {ord.orderedAt} · {ord.orderedBy} ({ord.department}) · Sample: {ord.sampleType}
            </p>

            {ord.readings.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-0.5">
                {ord.readings.map((r) => (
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

            {ord.labNotes && (
              <p className="text-[10px] text-[var(--os-ink-2)]">
                <strong>Lab Findings:</strong> {ord.labNotes}
              </p>
            )}
            {ord.doctorNotes && (
              <p className="text-[10px] text-[#166534] font-semibold">
                <strong>Doctor Verification:</strong> {ord.doctorNotes}
              </p>
            )}
          </div>
        ))
      )}

      <LabReportModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        allowDoctorVerify={currentRole === 'doctor'}
      />
    </div>
  );
};
