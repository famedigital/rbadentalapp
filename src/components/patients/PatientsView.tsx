import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Box,
  CalendarDays,
  Camera,
  Check,
  ClipboardPlus,
  Download,
  Edit3,
  HeartPulse,
  MessageCircle,
  Phone,
  Printer,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { getOffsetDateISO } from '../../data/seedData';
import { buildWhatsAppUrl, formatPatientWhatsAppReport } from '../../data/clinicalProtocols';
import type { Patient, PatientCategory, ReadinessClass } from '../../types/dental';
import { BottomSheet } from '../layout/BottomSheet';
import { PrintCenterSheet } from '../print/PrintCenterSheet';
import {
  EditableSoapNoteCard,
  EditableToothLogCard,
} from './ClinicalRecordEditors';
import { MedicationsPanel } from './MedicationsPanel';
import { PatientLabHistoryPanel } from '../lab/LabReportModal';
import { KuratoPatientChart } from './KuratoPatientChart';

const READINESS_BADGE: Record<ReadinessClass, string> = {
  'Class 1': 'bg-[var(--os-tile-2)] text-[var(--os-good)] border-[var(--os-good)]/35',
  'Class 2': 'bg-[var(--os-coral-soft)] text-[var(--os-coral)] border-[var(--os-coral)]/35',
  'Class 3': 'bg-[var(--os-tile-3)] text-[var(--os-warn)] border-[var(--os-warn)]/35',
  'Class 4': 'bg-[var(--os-coral-soft)] text-[var(--os-bad)] border-[var(--os-bad)]/35',
};

export const PatientsView: React.FC = () => {
  const patients = useDentalStore((s) => s.patients);
  const appointments = useDentalStore((s) => s.appointments);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const setActivePatient = useDentalStore((s) => s.setActivePatient);
  const openPatientIn3D = useDentalStore((s) => s.openPatientIn3D);
  const addPatient = useDentalStore((s) => s.addPatient);
  const updatePatient = useDentalStore((s) => s.updatePatient);
  const updateReadinessClass = useDentalStore((s) => s.updateReadinessClass);
  const openQuickLog = useDentalStore((s) => s.openQuickLog);
  const addPrescription = useDentalStore((s) => s.addPrescription);

  const [query, setQuery] = useState('');
  const [queueTab, setQueueTab] = useState<'all' | 'today' | 'upcoming' | 'risk'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | PatientCategory>('ALL');
  const [readinessFilter, setReadinessFilter] = useState<string>('ALL');
  const [allergyOnly, setAllergyOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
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
  const labOrders = useDentalStore((s) => s.labOrders);
  const [detailTab, setDetailTab] = useState<'overview' | 'logs' | 'rx' | 'labs' | 'media'>('overview');
  const [viewStyle, setViewStyle] = useState<'kurato' | 'table'>('kurato');
  const [zoomedSnapshot, setZoomedSnapshot] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);

  // New Patient Form
  const [category, setCategory] = useState<PatientCategory>('Public');
  const [cid, setCid] = useState('');
  const [serviceNo, setServiceNo] = useState('');
  const [rank, setRank] = useState('Sep.');
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('Thimphu (Civilian)');
  const [age, setAge] = useState('26');
  const [gender, setGender] = useState<'M' | 'F'>('M');
  const [phone, setPhone] = useState('+975 17 ');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [allergiesText, setAllergiesText] = useState('');

  const todayISO = getOffsetDateISO(0);

  const todayPatientIds = useMemo(
    () =>
      new Set(
        appointments
          .filter((a) => a.date === todayISO || a.status === 'checked-in' || a.status === 'in-chair')
          .map((a) => a.patientId)
      ),
    [appointments, todayISO]
  );

  const upcomingPatientIds = useMemo(
    () =>
      new Set(
        appointments
          .filter((a) => a.date > todayISO && a.status !== 'completed')
          .map((a) => a.patientId)
      ),
    [appointments, todayISO]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      if (queueTab === 'today' && !todayPatientIds.has(p.id)) return false;
      if (queueTab === 'upcoming' && !upcomingPatientIds.has(p.id)) return false;
      if (queueTab === 'risk' && p.allergies.length === 0 && p.systemicConditions.length === 0) {
        return false;
      }
      if (categoryFilter !== 'ALL' && (p.category ?? 'RBA Personnel') !== categoryFilter) {
        return false;
      }
      if (readinessFilter !== 'ALL' && p.readinessClass !== readinessFilter) return false;
      if (allergyOnly && p.allergies.length === 0 && p.systemicConditions.length > 0 === false) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.cid ?? '').toLowerCase().includes(q) ||
        p.serviceNo.toLowerCase().includes(q) ||
        p.rank.toLowerCase().includes(q) ||
        p.unit.toLowerCase().includes(q) ||
        p.phone.toLowerCase().includes(q)
      );
    });
  }, [
    patients,
    query,
    queueTab,
    todayPatientIds,
    upcomingPatientIds,
    categoryFilter,
    readinessFilter,
    allergyOnly,
  ]);

  const allergyAlertCount = useMemo(
    () => patients.filter((p) => p.allergies.length > 0 || p.systemicConditions.length > 0).length,
    [patients]
  );
  const pendingRxPatients = useMemo(
    () => patients.filter((p) => p.prescriptions.some((r) => !r.dispensed)).length,
    [patients]
  );
  const class1Pct = useMemo(() => {
    if (patients.length === 0) return 0;
    return Math.round(
      (patients.filter((p) => p.readinessClass === 'Class 1').length / patients.length) * 100
    );
  }, [patients]);

  const handleExportCsv = () => {
    const header = ['CID', 'ServiceNo', 'Rank', 'Name', 'Category', 'Age', 'Gender', 'BloodGroup', 'Phone', 'Allergies', 'Readiness'];
    const rows = filtered.map((p) => [
      p.cid ?? '',
      p.serviceNo,
      p.rank,
      p.name,
      p.category ?? 'RBA Personnel',
      String(p.age),
      p.gender,
      p.bloodGroup,
      p.phone,
      p.allergies.join('; '),
      p.readinessClass,
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hospital-patient-registry-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const liveDetail: Patient =
    patients.find((p) => p.id === activePatientId) ?? filtered[0] ?? patients[0];

  const allToothLogs = useMemo(() => {
    if (!liveDetail) return [];
    return Object.values(liveDetail.teeth)
      .flatMap((t) => t.logs)
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [liveDetail]);

  const allToothPhotos = useMemo(() => {
    if (!liveDetail) return [];
    return Object.values(liveDetail.teeth)
      .flatMap((t) => t.photos ?? [])
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  }, [liveDetail]);

  const handleAddPatient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (category === 'Public' && !cid.trim() && !phone.trim()) return;
    if (category !== 'Public' && !serviceNo.trim()) return;
    addPatient({
      category,
      cid: cid.trim() || '11509000000',
      serviceNo: category === 'Public' ? 'PUBLIC' : serviceNo.trim().toUpperCase(),
      rank: category === 'Public' ? '' : category === 'RBA Family' ? 'Family' : rank,
      name: name.trim(),
      unit: unit.trim() || (category === 'Public' ? 'Thimphu (Civilian)' : 'RBA HQ'),
      age: Number(age) || 25,
      gender,
      phone: phone.trim(),
      bloodGroup,
      allergies: allergiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      systemicConditions: [],
      readinessClass: 'Class 1',
    });
    setAddOpen(false);
    setCid('');
    setServiceNo('');
    setName('');
    setAllergiesText('');
  };

  const renderMasterFileBody = () => {
    if (!liveDetail) return null;
    const totalPhotos =
      (liveDetail.photos ?? []).length + allToothPhotos.length + (liveDetail.snapshots ?? []).length;
    const totalLogs =
      allToothLogs.length + liveDetail.soapNotes.length + (liveDetail.specialtyRecords ?? []).length;
    const patientLabsCount = labOrders.filter((o) => o.patientId === liveDetail.id).length;

    return (
      <div className="space-y-3.5">
        {/* Calm Segmented Tabs */}
        <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)]">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'logs', label: `Logs (${totalLogs})` },
            { id: 'rx', label: `Meds (${liveDetail.prescriptions.length})` },
            { id: 'labs', label: `Labs (${patientLabsCount})` },
            { id: 'media', label: `Media (${totalPhotos + liveDetail.radiographs.length})` },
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

        {/* TAB 1: OVERVIEW (Clinical Summary KPIs + Recent Activity + Readiness) */}
        {detailTab === 'overview' && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">Teeth Findings</p>
                <p className="text-lg font-extrabold text-[var(--os-coral)]">
                  {Object.values(liveDetail.teeth).filter((t) => t.status !== 'healthy').length}
                </p>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">Clinical Logs</p>
                <p className="text-lg font-extrabold text-[var(--os-ink)]">{totalLogs}</p>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">Prescriptions</p>
                <p className="text-lg font-extrabold text-emerald-300">
                  {liveDetail.prescriptions.length}
                </p>
              </div>
              <div className="p-2.5 rounded-xl glass-card">
                <p className="text-[10px] text-[var(--os-ink-soft)]">Media &amp; X-Rays</p>
                <p className="text-lg font-extrabold text-amber-300">
                  {totalPhotos + liveDetail.radiographs.length}
                </p>
              </div>
            </div>

            {/* Deployment Readiness 1-Tap Selector */}
            <div className="p-3 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)] flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                  Deployment Dental Readiness
                </span>
                <span className="text-[10px] text-[var(--os-ink-soft)]">Last visit: {liveDetail.lastVisit}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Class 1', 'Class 2', 'Class 3', 'Class 4'] as ReadinessClass[]).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => updateReadinessClass(liveDetail.id, cls)}
                    className={`py-1.5 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                      liveDetail.readinessClass === cls
                        ? READINESS_BADGE[cls]
                        : 'bg-[var(--os-card-2)] text-[var(--os-ink-soft)] border-[var(--os-line)] hover:border-white/20'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Clinical Activity Preview */}
            <div className="p-3 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)]">
                  Recent Clinical Activity
                </span>
                {totalLogs > 0 && (
                  <button
                    type="button"
                    onClick={() => setDetailTab('logs')}
                    className="text-[10px] font-bold text-[var(--os-coral)] hover:underline cursor-pointer"
                  >
                    View all →
                  </button>
                )}
              </div>
              {allToothLogs.length === 0 && liveDetail.soapNotes.length === 0 ? (
                <p className="text-xs text-[var(--os-ink-soft)] py-2">No recent clinical logs recorded.</p>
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

            {/* Demographics & Lifestyle Summary */}
            <div className="p-3.5 rounded-2xl glass-card grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <p className="text-[10px] text-[var(--os-ink-soft)]">CID Number</p>
                <p className="font-mono font-bold text-[var(--os-ink)]">{liveDetail.cid}</p>
              </div>
              <div>
                <p className="text-[10px] text-[var(--os-ink-soft)]">Category / Service</p>
                <p className="font-bold text-[var(--os-ink)]">{liveDetail.serviceNo}</p>
              </div>
              <div>
                <p className="text-[10px] text-[var(--os-ink-soft)]">Blood Group</p>
                <p className="font-bold text-rose-300">{liveDetail.bloodGroup}</p>
              </div>
              <div>
                <p className="text-[10px] text-[var(--os-ink-soft)]">Unit / Address</p>
                <p className="font-semibold text-[var(--os-ink)] truncate">{liveDetail.unit}</p>
              </div>
              <div>
                <p className="text-[10px] text-[var(--os-ink-soft)]">Phone</p>
                <a href={`tel:${liveDetail.phone}`} className="font-semibold text-[var(--os-coral)] hover:underline">
                  {liveDetail.phone}
                </a>
              </div>
              <div>
                <p className="text-[10px] text-[var(--os-ink-soft)]">Age / Gender</p>
                <p className="font-semibold text-[var(--os-ink)]">
                  {liveDetail.age} yrs / {liveDetail.gender}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: CLINICAL LOGS (SPECIALTY + TEETH + SOAP) */}
        {detailTab === 'logs' && (
          <div className="space-y-2.5">
            {totalLogs === 0 && (
              <p className="text-xs text-[var(--os-ink-soft)] text-center py-8">
                No clinical logs yet. Tap + Log Visit or open 3D Chart to record findings.
              </p>
            )}

            {(liveDetail.specialtyRecords ?? []).map((rec) => (
              <div key={rec.id} className="p-3 rounded-2xl glass-card space-y-1.5 border-l-2 border-l-amber-400">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-amber-300">
                    {rec.department}
                    {rec.toothFdi ? ` • #${rec.toothFdi}` : ''}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--os-ink-soft)]">{rec.date}</span>
                </div>
                <p className="text-xs font-semibold text-[var(--os-ink)]">{rec.summary}</p>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(rec.metrics).map(([k, v]) => (
                    <span
                      key={k}
                      className="px-1.5 py-0.5 rounded bg-[var(--os-card-2)] border border-[var(--os-line)] text-[9px] text-[var(--os-ink-2)]"
                    >
                      <strong className="text-[var(--os-ink-soft)]">{k}:</strong> {v}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            {allToothLogs.map((log) => (
              <EditableToothLogCard key={log.id} patientId={liveDetail.id} log={log} />
            ))}

            {liveDetail.soapNotes.map((s) => (
              <EditableSoapNoteCard key={s.id} patientId={liveDetail.id} note={s} />
            ))}
          </div>
        )}

        {/* TAB 3: MEDICATIONS (Kurato-inspired regimen UI) */}
        {detailTab === 'rx' && (
          <MedicationsPanel
            patient={liveDetail}
            onPrescribe={() =>
              addPrescription(liveDetail.id, {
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

        {/* TAB 3B: FULL HISTORICAL TO PRESENT LAB REPORTS */}
        {detailTab === 'labs' && <PatientLabHistoryPanel patientId={liveDetail.id} />}

        {/* TAB 4: MEDIA, PHOTOS, 3D SNAPSHOTS & RADIOGRAPHS */}
        {detailTab === 'media' && (
          <div className="space-y-3">
            {totalPhotos === 0 && liveDetail.radiographs.length === 0 && (
              <p className="text-xs text-[var(--os-ink-soft)] text-center py-8">
                No photos, 3D snapshots, or radiographs recorded yet.
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {allToothPhotos.map((ph) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => setZoomedSnapshot(ph.imageDataUrl)}
                  className="p-2.5 rounded-2xl glass-card border-emerald-500/30 text-left space-y-1.5 hover:border-emerald-400/60 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-emerald-300 flex items-center gap-1">
                      <Camera className="w-3 h-3" /> #{ph.toothFdi} • {ph.phase}
                    </span>
                    <span className="font-mono text-[var(--os-ink-soft)]">{ph.timestamp}</span>
                  </div>
                  <img
                    src={ph.imageDataUrl}
                    alt={ph.caption}
                    className="w-full h-36 object-cover rounded-xl bg-[var(--os-panel)]"
                  />
                  <p className="text-[11px] text-[var(--os-ink)] truncate">{ph.caption}</p>
                </button>
              ))}

              {(liveDetail.photos ?? []).map((ph) => (
                <button
                  key={ph.id}
                  type="button"
                  onClick={() => setZoomedSnapshot(ph.imageDataUrl)}
                  className="p-2.5 rounded-2xl glass-card border-sky-500/30 text-left space-y-1.5 hover:border-sky-400/60 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-[var(--os-coral)] flex items-center gap-1">
                      <Camera className="w-3 h-3" /> {ph.slot}
                    </span>
                    <span className="font-mono text-[var(--os-ink-soft)]">{ph.timestamp}</span>
                  </div>
                  <img
                    src={ph.imageDataUrl}
                    alt={ph.slot}
                    className="w-full h-36 object-cover rounded-xl bg-[var(--os-panel)]"
                  />
                  <p className="text-[10px] text-[var(--os-ink-soft)] truncate">
                    {ph.department} • {ph.clinician}
                  </p>
                </button>
              ))}

              {(liveDetail.snapshots ?? []).map((snap) => (
                <button
                  key={snap.id}
                  type="button"
                  onClick={() => setZoomedSnapshot(snap.imageDataUrl)}
                  className="p-2.5 rounded-2xl glass-card border-amber-500/30 text-left space-y-1.5 hover:border-amber-400/60 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-amber-300">
                      3D SNAP • {snap.viewMode.toUpperCase()}
                    </span>
                    <span className="font-mono text-[var(--os-ink-soft)]">{snap.timestamp}</span>
                  </div>
                  <img
                    src={snap.imageDataUrl}
                    alt={snap.caption}
                    className="w-full h-36 object-cover rounded-xl bg-[var(--os-panel)]"
                  />
                  <p className="text-[11px] font-semibold text-[var(--os-ink)] truncate">{snap.caption}</p>
                </button>
              ))}
            </div>

            {liveDetail.radiographs.map((rad) => (
              <div key={rad.id} className="p-3 rounded-2xl glass-card space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-purple-300">
                    {rad.type} {rad.toothFdi ? `(#${rad.toothFdi})` : ''}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--os-ink-soft)]">{rad.date}</span>
                </div>
                <p className="text-[11px] text-[var(--os-ink-2)]">{rad.findings}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Sleek Enterprise Header + Single Unified Toolbar */}
      <div className="shrink-0 px-3 lg:px-5 pt-4 pb-2.5 space-y-3 border-b border-[var(--os-line)]">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3 flex-wrap">
            <div>
              <h1 className="text-[26px] lg:text-[30px] font-extrabold text-[var(--os-ink)] tracking-tight leading-tight">
                Patients
              </h1>
              <p className="text-sm text-[var(--os-ink-soft)] mt-0.5">
                {filtered.length} of {patients.length} on the roster
              </p>
            </div>

            {/* Compact Executive KPI Pills (Desktop) */}
            <div className="hidden xl:flex items-center gap-1.5 pl-3 border-l border-[var(--os-line)] text-[11px]">
              <span className="px-2.5 py-1 rounded-full bg-[var(--os-panel)] border border-[var(--os-line)] text-[var(--os-ink-2)] font-semibold">
                Registry: <strong className="text-[var(--os-ink)]">{patients.length}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[var(--os-coral-soft)] border border-[var(--os-coral)]/25 text-[var(--os-coral)] font-semibold">
                Alerts: <strong>{allergyAlertCount}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[var(--os-tile-3)] border border-[var(--os-line)] text-[var(--os-warn)] font-semibold">
                Pending Rx: <strong>{pendingRxPatients}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[var(--os-tile-2)] border border-[var(--os-line)] text-[var(--os-good)] font-semibold">
                Class 1: <strong>{class1Pct}%</strong>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className={`lg:hidden px-2.5 py-1.5 rounded-xl glass-card border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                mobileFiltersOpen || categoryFilter !== 'ALL' || readinessFilter !== 'ALL' || allergyOnly
                  ? 'border-sky-400/50 text-[var(--os-coral)]'
                  : 'border-[var(--os-line)] text-[var(--os-ink)]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
            </button>
            <div className="inline-flex items-center p-0.5 rounded-full bg-[#E2E1DC] border border-black/10">
              <button
                type="button"
                onClick={() => setViewStyle('kurato')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  viewStyle === 'kurato'
                    ? 'bg-[#212120] text-[#F1F0EC] shadow-xs'
                    : 'text-[#555553] hover:text-[#212120]'
                }`}
              >
                Patient Chart
              </button>
              <button
                type="button"
                onClick={() => setViewStyle('table')}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                  viewStyle === 'table'
                    ? 'bg-[#212120] text-[#F1F0EC] shadow-xs'
                    : 'text-[#555553] hover:text-[#212120]'
                }`}
              >
                Registry Table
              </button>
            </div>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-2.5 py-1.5 rounded-xl glass-card border border-[var(--os-line)] text-[11px] font-semibold text-[var(--os-ink)] hover:border-[var(--os-line-2)] flex items-center gap-1.5 cursor-pointer transition"
            >
              <Download className="w-3.5 h-3.5 text-[var(--os-ink-soft)]" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="px-3 py-1.5 rounded-xl gemini-btn font-bold text-xs flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Register Patient
            </button>
          </div>
        </div>

        {/* Single Unified Toolbar: Queue Segmented Tabs + Search + Dropdown Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
          <div className="flex gap-1 p-1 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] overflow-x-auto no-scrollbar shrink-0">
            {[
              { id: 'all', label: `All (${patients.length})` },
              { id: 'today', label: `Today (${todayPatientIds.size})` },
              { id: 'upcoming', label: `Upcoming (${upcomingPatientIds.size})` },
              { id: 'risk', label: `Alerts (${allergyAlertCount})` },
            ].map((qt) => (
              <button
                key={qt.id}
                type="button"
                onClick={() => setQueueTab(qt.id as typeof queueTab)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 transition cursor-pointer ${
                  queueTab === qt.id
                    ? 'bg-[var(--os-coral-soft)] text-[var(--os-coral)] border border-sky-400/40 shadow-xs'
                    : 'text-[var(--os-ink-soft)] hover:text-[var(--os-ink)] border border-transparent'
                }`}
              >
                {qt.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 flex-1 lg:max-w-2xl">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="w-3.5 h-3.5 text-[var(--os-ink-soft)] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter table by name, CID, service no., unit..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)] placeholder:text-[var(--os-ink-soft)] focus:outline-none focus:border-[var(--os-ink)]"
              />
            </div>

            <div className={`${mobileFiltersOpen ? 'flex' : 'hidden lg:flex'} items-center gap-1.5`}>
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-[11px] font-semibold text-[var(--os-ink)] cursor-pointer"
              >
                <option value="ALL">All Categories</option>
                <option value="Public">Public</option>
                <option value="RBA Personnel">RBA Personnel</option>
                <option value="RBA Family">RBA Family</option>
              </select>

              <select
                aria-label="Filter by readiness"
                value={readinessFilter}
                onChange={(e) => setReadinessFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-[11px] font-semibold text-[var(--os-ink)] cursor-pointer"
              >
                <option value="ALL">All Readiness</option>
                <option value="Class 1">Class 1</option>
                <option value="Class 2">Class 2</option>
                <option value="Class 3">Class 3</option>
                <option value="Class 4">Class 4</option>
              </select>

              <button
                type="button"
                onClick={() => setAllergyOnly((v) => !v)}
                className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border shrink-0 flex items-center gap-1 transition cursor-pointer ${
                  allergyOnly
                    ? 'bg-rose-500/20 text-rose-300 border-rose-400/45'
                    : 'glass-card text-[var(--os-ink-2)] border-[var(--os-line)]'
                }`}
              >
                <AlertTriangle className="w-3 h-3 text-rose-400" />
                <span className="hidden sm:inline">Risk</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width Enterprise Data Table (Desktop) + Clean Tap-to-Modal Cards (Mobile) */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 lg:px-4 py-2 no-scrollbar">
        {filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 text-center space-y-2">
            <p className="text-sm font-bold text-[var(--os-ink)]">No patients in this view</p>
            <p className="text-xs text-[var(--os-ink-soft)]">
              Try switching tabs (All / Today&apos;s / Upcoming) or clearing your search filter.
            </p>
          </div>
        ) : viewStyle === 'kurato' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)] xl:grid-cols-[340px_minmax(0,1fr)] gap-4 items-start">
            {/* Kurato Left Roster Cards */}
            <aside className="space-y-2 lg:sticky lg:top-0 lg:max-h-[calc(100vh-195px)] lg:overflow-y-auto no-scrollbar pr-0.5">
              <div className="flex items-center justify-between px-1 pb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#666663]">
                  Patients ({filtered.length})
                </span>
                <span className="text-[11px] text-[#666663]">Tap to open chart</span>
              </div>
              {filtered.map((p) => {
                const isSelected = liveDetail?.id === p.id;
                const nextAppt = appointments.find(
                  (a) => a.patientId === p.id && a.status !== 'completed'
                );
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActivePatient(p.id)}
                    className={`w-full text-left p-3.5 rounded-[20px] transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#F1F0EC] ring-2 ring-[#212120] shadow-sm'
                        : 'bg-[#F1F0EC]/85 hover:bg-[#F1F0EC] border border-black/5'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                            isSelected
                              ? 'bg-[#212120] text-[#EAFA4F]'
                              : 'bg-[#E2E1DC] text-[#212120]'
                          }`}
                        >
                          {p.name
                            .split(' ')
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join('')}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-[#212120] truncate">
                            {p.rank ? `${p.rank} ` : ''}
                            {p.name}
                          </p>
                          <p className="text-[11px] font-mono text-[#666663] truncate">
                            {p.cid} • {p.age}y/{p.gender} • {p.bloodGroup}
                          </p>
                        </div>
                      </div>
                      {isSelected ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#EAFA4F] text-[#212120] text-[10px] font-extrabold shrink-0">
                          Open
                        </span>
                      ) : (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0 ${
                            READINESS_BADGE[p.readinessClass]
                          }`}
                        >
                          {p.readinessClass.split(' ')[0]}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[#555553] truncate">{p.unit}</span>
                      {p.allergies.length > 0 ? (
                        <span className="px-2 py-0.5 rounded-full bg-[#fef2f2] text-[#991b1b] text-[10px] font-bold shrink-0">
                          {p.allergies[0]}
                        </span>
                      ) : nextAppt ? (
                        <span className="text-[#212120] font-semibold shrink-0">
                          {nextAppt.date === todayISO ? `Today ${nextAppt.time}` : nextAppt.date}
                        </span>
                      ) : (
                        <span className="text-[#666663] shrink-0">Last {p.lastVisit}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </aside>

            {/* Kurato Active Patient Chart */}
            <div className="min-w-0">
              {liveDetail && <KuratoPatientChart key={liveDetail.id} patient={liveDetail} />}
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Data Table */}
            <div className="hidden md:block glass-card rounded-2xl overflow-hidden">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--os-line)] bg-[var(--os-card-2)] text-[10px] font-bold uppercase tracking-wider text-[var(--os-ink-soft)]">
                    <th className="py-2.5 px-3">Patient</th>
                    <th className="py-2.5 px-3">CID / Service No.</th>
                    <th className="py-2.5 px-3">Age / Sex / Blood</th>
                    <th className="py-2.5 px-3">Unit &amp; Phone</th>
                    <th className="py-2.5 px-3">Schedule / Last Visit</th>
                    <th className="py-2.5 px-3">Safety Alerts</th>
                    <th className="py-2.5 px-3">Readiness</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10 text-xs">
                  {filtered.map((p) => {
                    const nextAppt = appointments.find(
                      (a) => a.patientId === p.id && a.status !== 'completed'
                    );
                    return (
                      <tr
                        key={p.id}
                        onClick={() => {
                          setActivePatient(p.id);
                          setDetailModalOpen(true);
                        }}
                        className="hover:bg-[var(--os-card-2)] transition cursor-pointer group"
                      >
                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-2.5">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center text-[10px] font-extrabold shrink-0 border ${
                                (p.category ?? 'RBA Personnel') === 'Public'
                                  ? 'bg-emerald-500/15 text-[#166534] border-emerald-500/35'
                                  : 'bg-[var(--os-coral-soft)] text-[var(--os-coral)] border-[var(--os-coral)]/30'
                              }`}
                            >
                              {p.name
                                .split(' ')
                                .slice(0, 2)
                                .map((w) => w[0])
                                .join('')}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-[var(--os-ink)] group-hover:text-[var(--os-coral)] transition truncate">
                                {p.rank ? `${p.rank} ` : ''}
                                {p.name}
                              </p>
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                  (p.category ?? 'RBA Personnel') === 'Public'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : 'bg-[var(--os-coral-soft)] text-[var(--os-coral)]'
                                }`}
                              >
                                {p.category ?? 'RBA Personnel'}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-[var(--os-ink-2)]">
                          <div>{p.cid}</div>
                          <div className="text-[10px] text-[var(--os-ink-soft)]">{p.serviceNo}</div>
                        </td>
                        <td className="py-2.5 px-3 text-[var(--os-ink-2)]">
                          {p.age}y / {p.gender} • <strong className="text-[#991b1b]">{p.bloodGroup}</strong>
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="text-[var(--os-ink)] truncate max-w-[160px]">{p.unit}</div>
                          <div className="text-[10px] font-mono text-[var(--os-coral)]">{p.phone}</div>
                        </td>
                        <td className="py-2.5 px-3">
                          {nextAppt ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[var(--os-coral-soft)] text-[var(--os-coral)] text-[10px] font-bold">
                              <CalendarDays className="w-3 h-3" />
                              {nextAppt.date === todayISO ? `Today ${nextAppt.time}` : `${nextAppt.date} ${nextAppt.time}`}
                            </span>
                          ) : (
                            <span className="text-[11px] text-[var(--os-ink-soft)]">Last: {p.lastVisit}</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          {p.allergies.length > 0 ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/15 text-[#991b1b] border border-rose-400/30 text-[10px] font-bold">
                              <AlertTriangle className="w-3 h-3" />
                              {p.allergies[0]}
                            </span>
                          ) : (
                            <span className="text-[10px] text-[#166534] font-semibold">Clear</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              READINESS_BADGE[p.readinessClass]
                            }`}
                          >
                            {p.readinessClass}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActivePatient(p.id);
                                setEditForm({
                                  name: p.name,
                                  rank: p.rank,
                                  cid: p.cid,
                                  serviceNo: p.serviceNo,
                                  phone: p.phone,
                                  unit: p.unit,
                                  age: String(p.age),
                                  bloodGroup: p.bloodGroup,
                                  allergiesText: p.allergies.join(', '),
                                });
                                setEditModalOpen(true);
                                setDetailModalOpen(true);
                              }}
                              className="px-2.5 py-1 rounded-lg glass-card border border-[var(--os-line)] text-[10px] font-bold text-[#92400e] hover:border-amber-500/50 cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setActivePatient(p.id);
                                setEditModalOpen(false);
                                setDetailModalOpen(true);
                              }}
                              className="px-2.5 py-1 rounded-lg glass-card border border-[var(--os-line)] text-[10px] font-bold text-[var(--os-ink)] hover:border-[var(--os-line-2)] cursor-pointer"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                openPatientIn3D(p.id);
                              }}
                              className="px-2.5 py-1 rounded-lg gemini-btn text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Box className="w-3 h-3" />
                              3D
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Card Rows (Tap any card to open Details Modal) */}
            <div className="md:hidden space-y-2">
              {filtered.map((p) => {
                const nextAppt = appointments.find(
                  (a) => a.patientId === p.id && a.status !== 'completed'
                );
                return (
                  <div
                    key={p.id}
                    onClick={() => {
                      setActivePatient(p.id);
                      setDetailModalOpen(true);
                    }}
                    className="p-3 rounded-2xl glass-card border border-[var(--os-line)] space-y-2 cursor-pointer active:scale-[0.99] transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-9 h-9 rounded-xl bg-[var(--os-coral-soft)] border border-[var(--os-coral)]/30 text-[var(--os-coral)] flex items-center justify-center text-xs font-extrabold shrink-0">
                          {p.name
                            .split(' ')
                            .slice(0, 2)
                            .map((w) => w[0])
                            .join('')}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[var(--os-ink)] truncate">
                            {p.rank ? `${p.rank} ` : ''}
                            {p.name}
                          </p>
                          <p className="text-[10px] font-mono text-[var(--os-ink-soft)] truncate">
                            CID: {p.cid} • {p.phone}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold border shrink-0 ${
                          READINESS_BADGE[p.readinessClass]
                        }`}
                      >
                        {p.readinessClass}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-[var(--os-ink-soft)]">
                      <span>{p.unit} • {p.age}y/{p.gender} • {p.bloodGroup}</span>
                      <span className="text-[var(--os-coral)] font-semibold">
                        {nextAppt ? `${nextAppt.date} ${nextAppt.time}` : `Last ${p.lastVisit}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Patient 360 Details Modal (Opened on Row Click — Desktop & Mobile) */}
      <BottomSheet
        open={detailModalOpen && Boolean(liveDetail)}
        onClose={() => setDetailModalOpen(false)}
        wide
        title={liveDetail ? `${liveDetail.rank ? `${liveDetail.rank} ` : ''}${liveDetail.name}` : ''}
        subtitle={
          liveDetail
            ? `CID: ${liveDetail.cid} • ${liveDetail.serviceNo} • ${liveDetail.unit} • ${liveDetail.bloodGroup}`
            : ''
        }
        headerBadge={
          liveDetail && (
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                READINESS_BADGE[liveDetail.readinessClass]
              }`}
            >
              {liveDetail.readinessClass}
            </span>
          )
        }
      >
        {liveDetail && (
          <div className="space-y-4">
            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl glass-card space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl gemini-btn flex items-center justify-center text-xs font-extrabold shrink-0">
                    {liveDetail.name
                      .split(' ')
                      .slice(0, 2)
                      .map((w) => w[0])
                      .join('')}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[var(--os-ink)] truncate">
                      {liveDetail.age}y / {liveDetail.gender} •{' '}
                      <span className="text-rose-300">{liveDetail.bloodGroup}</span>
                    </p>
                    <a
                      href={`tel:${liveDetail.phone}`}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--os-coral)] hover:underline"
                    >
                      <Phone className="w-3 h-3" />
                      {liveDetail.phone}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setEditForm({
                          name: liveDetail.name,
                          rank: liveDetail.rank,
                          cid: liveDetail.cid,
                          serviceNo: liveDetail.serviceNo,
                          phone: liveDetail.phone,
                          unit: liveDetail.unit,
                          age: String(liveDetail.age),
                          bloodGroup: liveDetail.bloodGroup,
                          allergiesText: liveDetail.allergies.join(', '),
                        });
                        setEditModalOpen((v) => !v);
                      }}
                      className="block mt-1 text-[11px] font-bold text-amber-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      {editModalOpen ? 'Cancel Edit' : 'Edit Info / Phone'}
                    </button>
                  </div>
                </div>

                {editModalOpen && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      updatePatient(liveDetail.id, {
                        name: editForm.name.trim() || liveDetail.name,
                        rank: editForm.rank.trim(),
                        cid: editForm.cid.trim() || liveDetail.cid,
                        serviceNo: editForm.serviceNo.trim() || liveDetail.serviceNo,
                        phone: editForm.phone.trim() || liveDetail.phone,
                        unit: editForm.unit.trim() || liveDetail.unit,
                        age: Number(editForm.age) || liveDetail.age,
                        bloodGroup: editForm.bloodGroup.trim() || liveDetail.bloodGroup,
                        allergies: editForm.allergiesText
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      });
                      setEditModalOpen(false);
                    }}
                    className="pt-2 border-t border-[var(--os-line)] space-y-2 text-xs"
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
                    <div className="grid grid-cols-3 gap-1.5">
                      <input
                        value={editForm.unit}
                        onChange={(e) => setEditForm((f) => ({ ...f, unit: e.target.value }))}
                        placeholder="Unit / Address"
                        className="col-span-2 px-2 py-1.5 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                      />
                      <input
                        value={editForm.bloodGroup}
                        onChange={(e) => setEditForm((f) => ({ ...f, bloodGroup: e.target.value }))}
                        placeholder="Blood"
                        className="px-2 py-1.5 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
                      />
                    </div>
                    <input
                      value={editForm.allergiesText}
                      onChange={(e) => setEditForm((f) => ({ ...f, allergiesText: e.target.value }))}
                      placeholder="Allergies (comma separated)"
                      className="w-full px-2 py-1.5 rounded-lg bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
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

                {(liveDetail.allergies.length > 0 || liveDetail.systemicConditions.length > 0) && (
                  <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[var(--os-line)]">
                    {liveDetail.allergies.map((a) => (
                      <span
                        key={a}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-rose-500/15 border border-rose-400/35 text-[10px] font-bold text-rose-300"
                      >
                        <AlertTriangle className="w-3 h-3 text-rose-400" />
                        {a}
                      </span>
                    ))}
                    {liveDetail.systemicConditions.map((c) => (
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

              {/* Clean Action Stack */}
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDetailModalOpen(false);
                    openPatientIn3D(liveDetail.id);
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
                      setDetailModalOpen(false);
                      openQuickLog();
                    }}
                    className="py-2 px-2 rounded-xl glass-card border border-[var(--os-line)] text-[11px] font-semibold text-[var(--os-ink)] hover:border-[var(--os-line-2)] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ClipboardPlus className="w-3.5 h-3.5 text-[var(--os-coral)]" />
                    Log
                  </button>
                  <button
                    type="button"
                    onClick={() => setPrintOpen(true)}
                    className="py-2 px-2 rounded-xl glass-card border border-[var(--os-line)] text-[11px] font-semibold text-[var(--os-ink)] hover:border-[var(--os-line-2)] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-amber-300" />
                    Print
                  </button>
                  <a
                    href={buildWhatsAppUrl(
                      liveDetail.phone,
                      formatPatientWhatsAppReport({
                        rank: liveDetail.rank,
                        name: liveDetail.name,
                        serviceNo: liveDetail.serviceNo,
                        readinessClass: liveDetail.readinessClass,
                        findingsCount: Object.values(liveDetail.teeth).filter(
                          (t) => t.status !== 'healthy'
                        ).length,
                        latestProcedure: allToothLogs[0]?.title,
                        prescriptions: liveDetail.prescriptions.map(
                          (r) => `${r.medication} (${r.dosage}, ${r.frequency} x ${r.duration})`
                        ),
                      })
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 px-2 rounded-xl glass-card border border-[var(--os-line)] text-[11px] font-semibold text-emerald-300 hover:border-emerald-400/45 flex items-center justify-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    WA
                  </a>
                </div>
              </div>
            </div>

            {/* Right Tabbed Clinical Workspace */}
            <div>{renderMasterFileBody()}</div>
          </div>
        )}
      </BottomSheet>

      {/* Zoomed 3D Snapshot / Photo Modal */}
      {zoomedSnapshot && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setZoomedSnapshot(null)}
        >
          <img
            src={zoomedSnapshot}
            alt="Zoomed Clinical Capture"
            className="max-w-full max-h-[85dvh] rounded-2xl border border-white/20"
          />
        </div>
      )}

      {/* Register New Patient Sheet */}
      <BottomSheet
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Register Patient (Public / RBA)"
        subtitle="Creates full 32-tooth 3D dental record instantly"
      >
        <form onSubmit={handleAddPatient} className="space-y-2.5">
          {/* Patient Category Switcher */}
          <div className="grid grid-cols-3 gap-1.5">
            {(['Public', 'RBA Personnel', 'RBA Family'] as PatientCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  if (cat === 'Public') setUnit('Thimphu (Civilian)');
                  else if (cat === 'RBA Family') setUnit('Lungtenphu Married Qtrs');
                  else setUnit('Wing 1 — Lungtenphu HQ');
                }}
                className={`py-2 rounded-xl text-[10px] font-bold border transition ${
                  category === cat
                    ? 'gemini-btn border-transparent'
                    : 'bg-[var(--os-panel)] text-[var(--os-ink-soft)] border-slate-700'
                }`}
              >
                {cat === 'Public' ? 'Public / Civilian' : cat}
              </button>
            ))}
          </div>

          {category !== 'Public' && (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-[var(--os-ink-soft)] mb-1">Rank</label>
                <select
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
                >
                  {['Maj.', 'Capt.', 'Lt.', 'Sub.', 'Hav.', 'Nk.', 'Sep.', 'Family'].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-semibold text-[var(--os-ink-soft)] mb-1">
                  RBA Service No.
                </label>
                <input
                  type="text"
                  required
                  placeholder="RBA-40912"
                  value={serviceNo}
                  onChange={(e) => setServiceNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required={category === 'Public'}
              placeholder="Bhutan CID (11 digits)"
              value={cid}
              onChange={(e) => setCid(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            />
            <input
              type="text"
              required={category === 'Public'}
              placeholder="Phone (+975 ...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            />
          </div>

          <input
            type="text"
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
          />

          <input
            type="text"
            placeholder={category === 'Public' ? 'Address / Dzongkhag' : 'Unit / Wing'}
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
          />

          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              placeholder="Age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            />
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as 'M' | 'F')}
              className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            >
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
            >
              {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            placeholder="Allergies (comma separated, e.g. Penicillin, Latex)"
            value={allergiesText}
            onChange={(e) => setAllergiesText(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
          />

          <button
            type="submit"
            className="w-full py-3 rounded-xl gemini-btn font-bold text-xs active:scale-98 transition"
          >
            Create Patient & Open 3D Chart
          </button>
        </form>
      </BottomSheet>
      {/* Official Hospital Print Center (Reports, Rx, Tx, Patient Form) */}
      {liveDetail && (
        <PrintCenterSheet
          open={printOpen}
          onClose={() => setPrintOpen(false)}
          patient={liveDetail}
        />
      )}
    </div>
  );
};
