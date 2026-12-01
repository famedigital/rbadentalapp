import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Box,
  Camera,
  Check,
  ClipboardPlus,
  Edit3,
  FileText,
  HeartPulse,
  MessageCircle,
  Phone,
  Pill,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { buildWhatsAppUrl, formatPatientWhatsAppReport } from '../../data/clinicalProtocols';
import type { ReadinessClass } from '../../types/dental';
import { BottomSheet } from '../layout/BottomSheet';
import { PrintCenterSheet } from '../print/PrintCenterSheet';

const READINESS_BADGE: Record<ReadinessClass, string> = {
  'Class 1': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'Class 2': 'bg-sky-500/20 text-sky-300 border-sky-500/40',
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

  const [detailTab, setDetailTab] = useState<'overview' | 'logs' | 'rx' | 'media'>('overview');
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
        <div className="lg:grid lg:grid-cols-12 lg:gap-4 space-y-4 lg:space-y-0 items-start">
          {/* Left Summary Rail */}
          <div className="lg:col-span-4 space-y-3">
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
            <div className="p-3.5 rounded-2xl glass-card space-y-2.5">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  title="Upload Patient Photo"
                  className="relative w-12 h-12 rounded-xl gemini-btn flex items-center justify-center text-xs font-extrabold shrink-0 overflow-hidden cursor-pointer group"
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
                  <span className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <Camera className="w-4 h-4 text-white" />
                  </span>
                </button>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">
                    {patient.age}y / {patient.gender} •{' '}
                    <span className="text-rose-300">{patient.bloodGroup}</span>
                  </p>
                  <a
                    href={`tel:${patient.phone}`}
                    className="inline-flex items-center gap-1 text-[11px] font-mono text-sky-300 hover:underline"
                  >
                    <Phone className="w-3 h-3" />
                    {patient.phone}
                  </a>
                  <div className="flex items-center gap-3 mt-0.5">
                    <button
                      type="button"
                      onClick={() => photoInputRef.current?.click()}
                      className="text-[10px] font-bold text-sky-300 hover:underline cursor-pointer"
                    >
                      + Upload Photo
                    </button>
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
                      className="text-[10px] font-bold text-amber-300 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      {editOpen ? 'Cancel Edit' : 'Edit Info / Phone'}
                    </button>
                  </div>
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
                  className="pt-2 border-t border-white/10 space-y-2 text-xs"
                >
                  <div className="grid grid-cols-3 gap-1.5">
                    <input
                      value={editForm.rank}
                      onChange={(e) => setEditForm((f) => ({ ...f, rank: e.target.value }))}
                      placeholder="Rank"
                      className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white"
                    />
                    <input
                      value={editForm.name}
                      onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                      placeholder="Full Name"
                      className="col-span-2 px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    <input
                      value={editForm.phone}
                      onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))}
                      placeholder="Phone (+975...)"
                      className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white"
                    />
                    <input
                      value={editForm.cid}
                      onChange={(e) => setEditForm((f) => ({ ...f, cid: e.target.value }))}
                      placeholder="CID Number"
                      className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <input
                      value={editForm.unit}
                      onChange={(e) => setEditForm((f) => ({ ...f, unit: e.target.value }))}
                      placeholder="Unit / Address"
                      className="col-span-2 px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white"
                    />
                    <input
                      value={editForm.bloodGroup}
                      onChange={(e) => setEditForm((f) => ({ ...f, bloodGroup: e.target.value }))}
                      placeholder="Blood"
                      className="px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white"
                    />
                  </div>
                  <input
                    value={editForm.allergiesText}
                    onChange={(e) => setEditForm((f) => ({ ...f, allergiesText: e.target.value }))}
                    placeholder="Allergies (comma separated)"
                    className="w-full px-2 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl gemini-btn text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    Save Patient Info
                  </button>
                </form>
              )}

              {(patient.allergies.length > 0 || patient.systemicConditions.length > 0) && (
                <div className="flex flex-wrap gap-1.5 pt-1 border-t border-white/10">
                  {patient.allergies.map((a) => (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/15 border border-rose-400/35 text-[10px] font-bold text-rose-300"
                    >
                      <AlertTriangle className="w-3 h-3 text-rose-400" />
                      {a}
                    </span>
                  ))}
                  {patient.systemicConditions.map((c) => (
                    <span
                      key={c}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-[10px] font-bold text-amber-300"
                    >
                      <HeartPulse className="w-3 h-3 text-amber-400" />
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (onOpen3D) onOpen3D(patient.id);
                  else openPatientIn3D(patient.id);
                }}
                className="w-full py-2.5 px-3 rounded-xl gemini-btn text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Box className="w-4 h-4" />
                Select &amp; Open 3D Chart
              </button>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    if (onLogVisit) onLogVisit(patient.id);
                    else openQuickLog();
                  }}
                  className="py-2 px-2 rounded-xl glass-card border border-white/15 text-[11px] font-semibold text-slate-200 hover:border-sky-400/45 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ClipboardPlus className="w-3.5 h-3.5 text-sky-300" />
                  Log
                </button>
                <button
                  type="button"
                  onClick={() => setPrintOpen(true)}
                  className="py-2 px-2 rounded-xl glass-card border border-white/15 text-[11px] font-semibold text-slate-200 hover:border-sky-400/45 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-300" />
                  Print
                </button>
                <a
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
                  className="py-2 px-2 rounded-xl glass-card border border-white/15 text-[11px] font-semibold text-emerald-300 hover:border-emerald-400/45 flex items-center justify-center gap-1"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WA
                </a>
              </div>
            </div>
          </div>

          {/* Right Tabbed Clinical Workspace */}
          <div className="lg:col-span-8 space-y-3">
            <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'logs', label: `Logs (${totalLogs})` },
                { id: 'rx', label: `Rx (${patient.prescriptions.length})` },
                { id: 'media', label: `Media (${totalPhotos + patient.radiographs.length})` },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setDetailTab(t.id as typeof detailTab)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    detailTab === t.id
                      ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                      : 'text-slate-400 hover:text-white border border-transparent'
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
                    <p className="text-[10px] text-slate-400">Teeth Findings</p>
                    <p className="text-lg font-extrabold text-sky-300">
                      {Object.values(patient.teeth).filter((t) => t.status !== 'healthy').length}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl glass-card">
                    <p className="text-[10px] text-slate-400">Clinical Logs</p>
                    <p className="text-lg font-extrabold text-white">{totalLogs}</p>
                  </div>
                  <div className="p-2.5 rounded-xl glass-card">
                    <p className="text-[10px] text-slate-400">Prescriptions</p>
                    <p className="text-lg font-extrabold text-emerald-300">
                      {patient.prescriptions.length}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl glass-card">
                    <p className="text-[10px] text-slate-400">Media &amp; X-Rays</p>
                    <p className="text-lg font-extrabold text-amber-300">
                      {totalPhotos + patient.radiographs.length}
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-2xl glass-card space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                      Deployment Dental Readiness
                    </span>
                    <span className="text-[10px] text-slate-400">Last visit: {patient.lastVisit}</span>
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
                            : 'bg-white/5 text-slate-400 border-white/10 hover:border-white/20'
                        }`}
                      >
                        {cls}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-2xl glass-card space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Recent Clinical Activity
                  </span>
                  {allToothLogs.length === 0 ? (
                    <p className="text-xs text-slate-400">No recent tooth logs recorded.</p>
                  ) : (
                    <div className="space-y-1.5">
                      {allToothLogs.slice(0, 3).map((log) => (
                        <div
                          key={log.id}
                          className="px-2.5 py-2 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-semibold text-slate-200 truncate">
                            #{log.toothFdi} • {log.title}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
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
                  <div key={log.id} className="p-3 rounded-2xl glass-card space-y-1 border-l-2 border-l-sky-400">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="font-bold text-sky-300">Tooth #{log.toothFdi} • {log.kind.toUpperCase()}</span>
                      <span className="text-slate-500">{log.timestamp}</span>
                    </div>
                    <p className="text-xs font-bold text-white">{log.title}</p>
                    <p className="text-[11px] text-slate-300">{log.details}</p>
                  </div>
                ))}
                {patient.soapNotes.map((s) => (
                  <div key={s.id} className="p-3 rounded-2xl glass-card space-y-1 border-l-2 border-l-emerald-400 text-[11px]">
                    <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300">
                      <span className="flex items-center gap-1"><FileText className="w-3 h-3" /> SOAP NOTE</span>
                      <span className="font-mono text-slate-500">{s.date}</span>
                    </div>
                    <p className="text-slate-200"><strong>S:</strong> {s.subjective}</p>
                    <p className="text-slate-200"><strong>A:</strong> {s.assessment}</p>
                    <p className="text-slate-200"><strong>P:</strong> {s.plan}</p>
                  </div>
                ))}
              </div>
            )}

            {detailTab === 'rx' && (
              <div className="space-y-2">
                {patient.prescriptions.map((rx) => (
                  <div key={rx.id} className="p-3 rounded-2xl glass-card flex items-start justify-between gap-2 text-xs">
                    <div>
                      <p className="font-bold text-white flex items-center gap-1.5">
                        <Pill className="w-3.5 h-3.5 text-emerald-400" />
                        {rx.medication}
                      </p>
                      <p className="text-[11px] text-slate-300">{rx.dosage} • {rx.frequency} • {rx.duration}</p>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">{rx.date}</span>
                  </div>
                ))}
              </div>
            )}

            {detailTab === 'media' && (
              <div className="grid grid-cols-2 gap-2">
                {(patient.photos ?? []).map((ph) => (
                  <div key={ph.id} className="p-2 rounded-xl glass-card space-y-1">
                    <img src={ph.imageDataUrl} alt={ph.slot} className="w-full h-28 object-cover rounded-lg" />
                    <p className="text-[10px] font-bold text-sky-300 flex items-center gap-1 truncate">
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
