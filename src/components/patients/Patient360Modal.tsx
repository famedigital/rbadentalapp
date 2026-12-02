import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Camera,
  Check,
  ClipboardPlus,
  Edit3,
  HeartPulse,
  MessageCircle,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { buildWhatsAppUrl, formatPatientWhatsAppReport } from '../../data/clinicalProtocols';
import type { ReadinessClass } from '../../types/dental';
import { BottomSheet } from '../layout/BottomSheet';
import { PrintCenterSheet } from '../print/PrintCenterSheet';
import {
  EditableSoapNoteCard,
  EditableToothLogCard,
} from './ClinicalRecordEditors';
import { MedicationsPanel } from './MedicationsPanel';
import { PatientLabHistoryPanel } from '../lab/LabReportModal';

const READINESS_BADGE: Record<ReadinessClass, string> = {
  'Class 1': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'Class 2': 'bg-[var(--os-coral-soft)] text-[var(--os-coral)] border-sky-500/40',
  'Class 3': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  'Class 4': 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

interface Patient360ModalProps {
  open: boolean;
  patientId: string | null;
  fallbackName?: string;
  onClose: () => void;
  onOpen3D?: (patientId: string) => void;
  onLogVisit?: (patientId: string) => void;
}

export const Patient360Modal: React.FC<Patient360ModalProps> = ({
  open,
  patientId,
  fallbackName,
  onClose,
  onOpen3D,
  onLogVisit,
}) => {
  const patients = useDentalStore((s) => s.patients);
  const updateReadinessClass = useDentalStore((s) => s.updateReadinessClass);
  const openPatientIn3D = useDentalStore((s) => s.openPatientIn3D);
  const openQuickLog = useDentalStore((s) => s.openQuickLog);
  const addClinicalPhoto = useDentalStore((s) => s.addClinicalPhoto);
  const updatePatient = useDentalStore((s) => s.updatePatient);
  const addPrescription = useDentalStore((s) => s.addPrescription);
  const labOrders = useDentalStore((s) => s.labOrders);

  const [detailTab, setDetailTab] = useState<'overview' | 'logs' | 'rx' | 'labs' | 'media'>('overview');
  const [printOpen, setPrintOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    rank: '',
    cid: '',
    serviceNo: '',
    phone: '',
    unit: '',
    age: '26',
    bloodGroup: 'O+',
    allergiesText: '',
  });
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const patient = useMemo(() => {
    if (!open) return null;
    if (patientId) {
      const byId = patients.find((p) => p.id === patientId);
      if (byId) return byId;
    }
    if (fallbackName) {
      const q = fallbackName.toLowerCase();
      const byName = patients.find((p) => p.name.toLowerCase().includes(q) || q.includes(p.name.toLowerCase()));
      if (byName) return byName;
    }
    return patients[0] ?? null;
  }, [open, patientId, fallbackName, patients]);

  const allToothLogs = useMemo(() => {
    if (!patient) return [];
    return Object.values(patient.teeth)
      .flatMap((t) => t.logs)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [patient]);

  const allToothPhotos = useMemo(() => {
    if (!patient) return [];
    return Object.values(patient.teeth)
      .flatMap((t) => t.photos ?? [])
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [patient]);

  if (!open || !patient) return null;

  const totalPhotos =
    (patient.photos ?? []).length + allToothPhotos.length + (patient.snapshots ?? []).length;
  const totalLogs =
    allToothLogs.length + patient.soapNotes.length + (patient.specialtyRecords ?? []).length;
  const patientLabsCount = labOrders.filter((o) => o.patientId === patient.id).length;

  return (
    <>
      <BottomSheet
        open={open}
        onClose={onClose}
        wide
        title={`${patient.rank ? `${patient.rank} ` : ''}${patient.name}`}
        subtitle={`CID: ${patient.cid} • ${patient.serviceNo} • ${patient.unit} • ${patient.bloodGroup}`}
        headerBadge={
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
              READINESS_BADGE[patient.readinessClass]
            }`}
          >
            {patient.readinessClass}
          </span>
        }
      >
        <div className="space-y-2.5">
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            capture="user"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  addClinicalPhoto(patient.id, {
                    slot: 'Front (Extraoral)',
                    department: 'General',
                    clinician: 'Clinician',
                    imageDataUrl: reader.result,
                    notes: 'Patient Profile Photo',
                  });
                }
              };
              reader.readAsDataURL(file);
            }}
          />

          {/* Compact identity + actions (one row, not half the drawer) */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              title="Upload Patient Photo"
              className="relative w-9 h-9 rounded-full bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] flex items-center justify-center text-[10px] font-extrabold shrink-0 overflow-hidden cursor-pointer"
            >
              {patient.photos?.[0]?.imageDataUrl ? (
                <img
                  src={patient.photos[0].imageDataUrl}
                  alt={patient.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                patient.name
                  .split(' ')
                  .slice(0, 2)
                  .map((w) => w[0])
                  .join('')
              )}
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold text-[var(--os-ink)] truncate">
                {patient.age}y / {patient.gender} · {patient.bloodGroup}
                <a
                  href={`tel:${patient.phone}`}
                  className="ml-1.5 font-mono text-[var(--os-coral)] hover:underline"
                >
                  {patient.phone}
                </a>
              </p>
              <div className="flex flex-wrap items-center gap-1 mt-0.5">
                {patient.allergies.map((a) => (
                  <span
                    key={a}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#fde8e6] text-[9px] font-bold text-[var(--os-bad)]"
                  >
                    <AlertTriangle className="w-2.5 h-2.5" />
                    {a}
                  </span>
                ))}
                {patient.systemicConditions.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[var(--os-tile-3)] text-[9px] font-bold text-[var(--os-warn)]"
                  >
                    <HeartPulse className="w-2.5 h-2.5" />
                    {c}
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    setEditForm({
                      name: patient.name,
                      rank: patient.rank,
                      cid: patient.cid,
                      serviceNo: patient.serviceNo,
                      phone: patient.phone,
                      unit: patient.unit,
                      age: String(patient.age),
                      bloodGroup: patient.bloodGroup,
                      allergiesText: patient.allergies.join(', '),
                    });
                    setEditOpen((v) => !v);
                  }}
                  className="text-[9px] font-bold text-[var(--os-ink-soft)] hover:text-[var(--os-ink)] inline-flex items-center gap-0.5 cursor-pointer"
                >
                  <Edit3 className="w-2.5 h-2.5" />
                  {editOpen ? 'Cancel' : 'Edit'}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                title="Open 3D Chart"
                onClick={() => {
                  onClose();
                  if (onOpen3D) onOpen3D(patient.id);
                  else openPatientIn3D(patient.id);
                }}
                className="h-8 px-2.5 rounded-full bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Box className="w-3.5 h-3.5" />
                3D
              </button>
              <button
                type="button"
                title="Quick Log"
                onClick={() => {
                  onClose();
                  if (onLogVisit) onLogVisit(patient.id);
                  else openQuickLog();
                }}
                className="h-8 w-8 rounded-full border border-[var(--os-line)] bg-[var(--os-panel)] text-[var(--os-coral)] inline-flex items-center justify-center cursor-pointer"
              >
                <ClipboardPlus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                title="Print"
                onClick={() => setPrintOpen(true)}
                className="h-8 w-8 rounded-full border border-[var(--os-line)] bg-[var(--os-panel)] text-[var(--os-ink-soft)] inline-flex items-center justify-center cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
              </button>
              <a
                title="WhatsApp"
                href={buildWhatsAppUrl(
                  patient.phone,
                  formatPatientWhatsAppReport({
                    rank: patient.rank,
                    name: patient.name,
                    serviceNo: patient.serviceNo,
                    readinessClass: patient.readinessClass,
                    findingsCount: Object.values(patient.teeth).filter(
                      (t) => t.status !== 'healthy'
                    ).length,
                    latestProcedure: allToothLogs[0]?.title,
                    prescriptions: patient.prescriptions.map(
                      (r) => `${r.medication} (${r.dosage}, ${r.frequency} x ${r.duration})`
                    ),
                  })
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 w-8 rounded-full border border-[var(--os-line)] bg-[var(--os-panel)] text-[var(--os-good)] inline-flex items-center justify-center"
              >
                <MessageCircle className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {editOpen && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updatePatient(patient.id, {
                  name: editForm.name.trim() || patient.name,
                  rank: editForm.rank.trim(),
                  cid: editForm.cid.trim() || patient.cid,
                  serviceNo: editForm.serviceNo.trim() || patient.serviceNo,
                  phone: editForm.phone.trim() || patient.phone,
                  unit: editForm.unit.trim() || patient.unit,
                  age: Number(editForm.age) || patient.age,
                  bloodGroup: editForm.bloodGroup.trim() || patient.bloodGroup,
                  allergies: editForm.allergiesText
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                });
                setEditOpen(false);
              }}
              className="p-2.5 rounded-xl border border-[var(--os-line)] bg-[var(--os-card-2)] space-y-2 text-xs"
            >
              <div className="grid grid-cols-3 gap-1.5">
                <input
                  value={editForm.rank}
                  onChange={(e) => setEditForm((f) => ({ ...f, rank: e.target.value }))}
                  placeholder="Rank"
                  className="px-2 py-1.5 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                />
                <input
                  value={editForm.name}
                  onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Full Name"
                  className="col-span-2 px-2 py-1.5 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  value={editForm.phone}
                  onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="Phone (+975...)"
                  className="px-2 py-1.5 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                />
                <input
                  value={editForm.cid}
                  onChange={(e) => setEditForm((f) => ({ ...f, cid: e.target.value }))}
                  placeholder="CID Number"
                  className="px-2 py-1.5 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2 rounded-full bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Save Patient Info
              </button>
            </form>
          )}

          <div className="space-y-2.5">
            <div className="grid grid-cols-5 gap-1 p-0.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)]">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'logs', label: `Logs (${totalLogs})` },
                { id: 'rx', label: `Meds (${patient.prescriptions.length})` },
                { id: 'labs', label: `Labs (${patientLabsCount})` },
                { id: 'media', label: `Media (${totalPhotos + patient.radiographs.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailTab(t.id as typeof detailTab)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    detailTab === t.id
                      ? 'bg-[var(--os-coral-soft)] text-[var(--os-coral)] border border-sky-400/40'
                      : 'text-[var(--os-ink-soft)] hover:text-[var(--os-ink)] border border-transparent'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {detailTab === 'overview' && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="p-2.5 rounded-xl glass-card">
                    <p className="text-[10px] text-[var(--os-ink-soft)]">Teeth Findings</p>
                    <p className="text-lg font-extrabold text-[var(--os-coral)]">
                      {Object.values(patient.teeth).filter((t) => t.status !== 'healthy').length}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl glass-card">
                    <p className="text-[10px] text-[var(--os-ink-soft)]">Clinical Logs</p>
                    <p className="text-lg font-extrabold text-[var(--os-ink)]">{totalLogs}</p>
                  </div>
                  <div className="p-2.5 rounded-xl glass-card">
                    <p className="text-[10px] text-[var(--os-ink-soft)]">Prescriptions</p>
                    <p className="text-lg font-extrabold text-emerald-300">
                      {patient.prescriptions.length}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl glass-card">
                    <p className="text-[10px] text-[var(--os-ink-soft)]">Media &amp; X-Rays</p>
                    <p className="text-lg font-extrabold text-amber-300">
                      {totalPhotos + patient.radiographs.length}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl glass-card space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)] flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                      Deployment Dental Readiness
                    </span>
                    <span className="text-[10px] text-[var(--os-ink-soft)]">Last visit: {patient.lastVisit}</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['Class 1', 'Class 2', 'Class 3', 'Class 4'] as ReadinessClass[]).map((cls) => (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => updateReadinessClass(patient.id, cls)}
                        className={`py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                          patient.readinessClass === cls
                            ? READINESS_BADGE[cls]
                            : 'bg-[var(--os-card-2)] text-[var(--os-ink-soft)] border-[var(--os-line)] hover:border-white/20'
                        }`}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-2xl glass-card space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)]">
                    Recent Clinical Activity
                  </span>
                  {allToothLogs.length === 0 ? (
                    <p className="text-xs text-[var(--os-ink-soft)]">No recent tooth logs recorded.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {allToothLogs.slice(0, 3).map((log) => (
                        <div
                          key={log.id}
                          className="px-2.5 py-2 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-semibold text-[var(--os-ink)] truncate">
                            #{log.toothFdi} • {log.title}
                          </span>
                          <span className="text-[10px] font-mono text-[var(--os-ink-soft)] shrink-0">
                            {log.timestamp}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {detailTab === 'logs' && (
              <div className="space-y-2">
                {allToothLogs.map((log) => (
                  <EditableToothLogCard key={log.id} patientId={patient.id} log={log} />
                ))}
                {patient.soapNotes.map((s) => (
                  <EditableSoapNoteCard key={s.id} patientId={patient.id} note={s} />
                ))}
              </div>
            )}

            {detailTab === 'rx' && (
              <MedicationsPanel
                patient={patient}
                onPrescribe={() =>
                  addPrescription(patient.id, {
                    medication: 'New medication',
                    dosage: '1 tablet',
                    frequency: 'BID',
                    duration: '7 Days',
                    instructions: 'As directed',
                    purpose: 'New prescription',
                    prescriber: 'Clinic',
                    timesPerDay: 2,
                    doseSlots: ['morning', 'evening'],
                    adherencePct: 0,
                    supplyDays: 7,
                    refillsLeft: 1,
                    status: 'active',
                  })
                }
              />
            )}

            {detailTab === 'labs' && <PatientLabHistoryPanel patientId={patient.id} />}

            {detailTab === 'media' && (
              <div className="grid grid-cols-2 gap-2">
                {(patient.photos ?? []).map((ph) => (
                  <div key={ph.id} className="p-2 rounded-xl glass-card space-y-1">
                    <img src={ph.imageDataUrl} alt={ph.slot} className="w-full h-28 object-cover rounded-lg" />
                    <p className="text-[10px] font-bold text-[var(--os-coral)] flex items-center gap-1 truncate">
                      <Camera className="w-3 h-3" /> {ph.slot}
                    </p>
                  </div>
                ))}
                {allToothPhotos.map((ph) => (
                  <div key={ph.id} className="p-2 rounded-xl glass-card space-y-1">
                    <img src={ph.imageDataUrl} alt={ph.caption} className="w-full h-28 object-cover rounded-lg" />
                    <p className="text-[10px] font-bold text-emerald-300 truncate">#{ph.toothFdi} • {ph.phase}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </BottomSheet>

      <PrintCenterSheet
        open={printOpen}
        onClose={() => setPrintOpen(false)}
        patient={patient}
        initialDoc="report"
      />
    </>
  );
};
