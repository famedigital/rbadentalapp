import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  Camera,
  ClipboardPlus,
  Download,
  FileText,
  HeartPulse,
  MessageCircle,
  Phone,
  Pill,
  Printer,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserPlus,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { buildWhatsAppUrl, formatPatientWhatsAppReport } from '../../data/clinicalProtocols';
import type { Patient, PatientCategory, ReadinessClass } from '../../types/dental';
import { BottomSheet } from '../layout/BottomSheet';
import { PrintCenterSheet } from '../print/PrintCenterSheet';

const READINESS_BADGE: Record<ReadinessClass, string> = {
  'Class 1': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  'Class 2': 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'Class 3': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  'Class 4': 'bg-rose-500/20 text-rose-300 border-rose-500/40',
};

export const PatientsView: React.FC = () => {
  const patients = useDentalStore((s) => s.patients);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const setActivePatient = useDentalStore((s) => s.setActivePatient);
  const openPatientIn3D = useDentalStore((s) => s.openPatientIn3D);
  const addPatient = useDentalStore((s) => s.addPatient);
  const updateReadinessClass = useDentalStore((s) => s.updateReadinessClass);
  const openQuickLog = useDentalStore((s) => s.openQuickLog);

  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | PatientCategory>('ALL');
  const [readinessFilter, setReadinessFilter] = useState<string>('ALL');
  const [allergyOnly, setAllergyOnly] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [detailTab, setDetailTab] = useState<'overview' | 'logs' | 'rx' | 'media'>('overview');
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return patients.filter((p) => {
      if (categoryFilter !== 'ALL' && (p.category ?? 'RBA Personnel') !== categoryFilter) {
        return false;
      }
      if (readinessFilter !== 'ALL' && p.readinessClass !== readinessFilter) return false;
      if (allergyOnly && p.allergies.length === 0 && p.systemicConditions.length === 0) {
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
  }, [patients, query, categoryFilter, readinessFilter, allergyOnly]);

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

    return (
      <div className="space-y-3.5">
        {/* Clean 4-Tab Segmented Control */}
        <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-white/5 border border-white/10">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'logs', label: `Logs (${totalLogs})` },
            { id: 'rx', label: `Rx (${liveDetail.prescriptions.length})` },
            { id: 'media', label: `Media (${totalPhotos + liveDetail.radiographs.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setDetailTab(t.id as typeof detailTab)}
              className={`py-2 px-2 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                detailTab === t.id
                  ? 'gemini-btn text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW */}
        {detailTab === 'overview' && (
          <div className="space-y-3">
            {/* Quick Clinical Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPrintOpen(true)}
                className="py-2.5 px-3 rounded-xl gemini-gold-btn font-bold text-xs flex items-center justify-center gap-1.5 active:scale-98 transition cursor-pointer"
              >
                <Printer className="w-4 h-4 shrink-0" />
                <span>Print Report / Rx / Tx / Form</span>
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
                className="py-2.5 px-3 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-98 transition"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span className="truncate">Send WhatsApp Report</span>
              </a>
            </div>

            {/* Deployment Readiness 1-Tap Selector */}
            <div className="p-3.5 rounded-2xl glass-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-sky-400" />
                  Deployment Dental Readiness
                </span>
                <span className="text-[10px] text-slate-400">Last visit: {liveDetail.lastVisit}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(['Class 1', 'Class 2', 'Class 3', 'Class 4'] as ReadinessClass[]).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => updateReadinessClass(liveDetail.id, cls)}
                    className={`py-2 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                      liveDetail.readinessClass === cls
                        ? READINESS_BADGE[cls]
                        : 'bg-white/5 text-slate-400 border-white/10 hover:border-white/20'
                    }`}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>

            {/* Demographics & Lifestyle Summary */}
            <div className="p-3.5 rounded-2xl glass-card grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <p className="text-[10px] text-slate-400">CID Number</p>
                <p className="font-mono font-bold text-white">{liveDetail.cid}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Category / Service</p>
                <p className="font-bold text-white">{liveDetail.serviceNo}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Blood Group</p>
                <p className="font-bold text-rose-300">{liveDetail.bloodGroup}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Unit / Address</p>
                <p className="font-semibold text-slate-200 truncate">{liveDetail.unit}</p>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Phone</p>
                <a href={`tel:${liveDetail.phone}`} className="font-semibold text-sky-300 hover:underline">
                  {liveDetail.phone}
                </a>
              </div>
              <div>
                <p className="text-[10px] text-slate-400">Age / Gender</p>
                <p className="font-semibold text-slate-200">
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
              <p className="text-xs text-slate-400 text-center py-8">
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
                  <span className="text-[10px] font-mono text-slate-500">{rec.date}</span>
                </div>
                <p className="text-xs font-semibold text-slate-100">{rec.summary}</p>
                <div className="flex flex-wrap gap-1">
                  {Object.entries(rec.metrics).map(([k, v]) => (
                    <span
                      key={k}
                      className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-[9px] text-slate-300"
                    >
                      <strong className="text-slate-400">{k}:</strong> {v}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            {allToothLogs.map((log) => (
              <div key={log.id} className="p-3 rounded-2xl glass-card space-y-1 border-l-2 border-l-sky-400">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold text-sky-300">
                    Tooth #{log.toothFdi} • {log.kind.toUpperCase()}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{log.timestamp}</span>
                </div>
                <p className="text-xs font-bold text-slate-100">{log.title}</p>
                <p className="text-[11px] text-slate-300">{log.details}</p>
              </div>
            ))}

            {liveDetail.soapNotes.map((s) => (
              <div key={s.id} className="p-3 rounded-2xl glass-card space-y-1 border-l-2 border-l-emerald-400">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-emerald-300 flex items-center gap-1">
                    <FileText className="w-3 h-3" /> SOAP NOTE
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{s.date}</span>
                </div>
                <p className="text-[11px] text-slate-200"><strong className="text-slate-400">S:</strong> {s.subjective}</p>
                <p className="text-[11px] text-slate-200"><strong className="text-slate-400">O:</strong> {s.objective}</p>
                <p className="text-[11px] text-slate-200"><strong className="text-slate-400">A:</strong> {s.assessment}</p>
                <p className="text-[11px] text-slate-200"><strong className="text-slate-400">P:</strong> {s.plan}</p>
              </div>
            ))}
          </div>
        )}

        {/* TAB 3: PRESCRIPTIONS & MEDS */}
        {detailTab === 'rx' && (
          <div className="space-y-2.5">
            {liveDetail.prescriptions.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-8">No prescriptions on file.</p>
            )}
            {liveDetail.prescriptions.map((rx) => (
              <div key={rx.id} className="p-3.5 rounded-2xl glass-card flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Pill className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-xs font-bold text-white">{rx.medication}</span>
                  </div>
                  <p className="text-[11px] text-slate-300">
                    {rx.dosage} • {rx.frequency} • {rx.duration}
                  </p>
                  <p className="text-[10px] text-slate-400">{rx.instructions}</p>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                      rx.dispensed
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                        : 'bg-amber-500/20 text-amber-300 border-amber-400/30'
                    }`}
                  >
                    {rx.dispensed ? 'Dispensed' : 'Pending'}
                  </span>
                  <p className="text-[10px] font-mono text-slate-500">{rx.date}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: MEDIA, PHOTOS, 3D SNAPSHOTS & RADIOGRAPHS */}
        {detailTab === 'media' && (
          <div className="space-y-3">
            {totalPhotos === 0 && liveDetail.radiographs.length === 0 && (
              <p className="text-xs text-slate-400 text-center py-8">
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
                    <span className="font-mono text-slate-500">{ph.timestamp}</span>
                  </div>
                  <img
                    src={ph.imageDataUrl}
                    alt={ph.caption}
                    className="w-full h-36 object-cover rounded-xl bg-slate-950"
                  />
                  <p className="text-[11px] text-slate-200 truncate">{ph.caption}</p>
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
                    <span className="font-bold text-sky-300 flex items-center gap-1">
                      <Camera className="w-3 h-3" /> {ph.slot}
                    </span>
                    <span className="font-mono text-slate-500">{ph.timestamp}</span>
                  </div>
                  <img
                    src={ph.imageDataUrl}
                    alt={ph.slot}
                    className="w-full h-36 object-cover rounded-xl bg-slate-950"
                  />
                  <p className="text-[10px] text-slate-400 truncate">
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
                    <span className="font-mono text-slate-500">{snap.timestamp}</span>
                  </div>
                  <img
                    src={snap.imageDataUrl}
                    alt={snap.caption}
                    className="w-full h-36 object-cover rounded-xl bg-slate-950"
                  />
                  <p className="text-[11px] font-semibold text-slate-100 truncate">{snap.caption}</p>
                </button>
              ))}
            </div>

            {liveDetail.radiographs.map((rad) => (
              <div key={rad.id} className="p-3 rounded-2xl glass-card space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-purple-300">
                    {rad.type} {rad.toothFdi ? `(#${rad.toothFdi})` : ''}
                  </span>
                  <span className="text-[10px] font-mono text-slate-500">{rad.date}</span>
                </div>
                <p className="text-[11px] text-slate-300">{rad.findings}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="h-full flex flex-col">
      {/* Search & Filter Header */}
      <div className="shrink-0 glass-panel border-x-0 border-t-0 px-3 lg:px-4 pt-2 pb-2 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div>
            <h1 className="text-sm lg:text-base font-extrabold gemini-text">
              Enterprise Patient Master Index (MPI)
            </h1>
            <p className="text-[11px] text-slate-400">
              {patients.length} Public &amp; RBA records • Showing {filtered.length}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className={`lg:hidden px-2.5 py-1.5 rounded-xl glass-card border text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                mobileFiltersOpen || categoryFilter !== 'ALL' || readinessFilter !== 'ALL' || allergyOnly
                  ? 'border-sky-400/50 text-sky-300'
                  : 'border-white/10 text-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filter</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-2.5 py-1.5 rounded-xl glass-card border border-white/10 text-[11px] font-bold text-slate-200 hover:border-sky-400/40 flex items-center gap-1.5 cursor-pointer transition"
            >
              <Download className="w-3.5 h-3.5 text-sky-300" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="px-3 py-1.5 rounded-xl gemini-gold-btn font-bold text-xs flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Register
            </button>
          </div>
        </div>

        {/* Enterprise Population KPI Strip (Desktop always visible, Mobile collapsible) */}
        <div className={`${mobileFiltersOpen ? 'grid' : 'hidden lg:grid'} grid-cols-2 sm:grid-cols-4 gap-2`}>
          <div className="px-3 py-2 rounded-xl glass-card">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Total Registry</p>
            <p className="text-base font-extrabold text-white">{patients.length}</p>
          </div>
          <div className="px-3 py-2 rounded-xl glass-card">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Allergy / Risk Alerts</p>
            <p className="text-base font-extrabold text-rose-400">{allergyAlertCount}</p>
          </div>
          <div className="px-3 py-2 rounded-xl glass-card">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Pending Pharmacy Rx</p>
            <p className="text-base font-extrabold text-amber-300">{pendingRxPatients}</p>
          </div>
          <div className="px-3 py-2 rounded-xl glass-card">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Class 1 Readiness</p>
            <p className="text-base font-extrabold text-emerald-400">{class1Pct}%</p>
          </div>
        </div>

        {/* Search Input + Category & Readiness Filters */}
        <div className="flex flex-col gap-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search CID, Phone, RBA Service No., Name..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-400/30"
              />
            </div>

            <div className={`${mobileFiltersOpen ? 'flex' : 'hidden lg:flex'} gap-1.5 overflow-x-auto no-scrollbar items-center`}>
              {(['ALL', 'Public', 'RBA Personnel', 'RBA Family'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-2.5 py-1.5 rounded-xl text-[10px] font-bold border shrink-0 transition ${
                    categoryFilter === cat
                      ? 'gemini-gold-btn border-transparent'
                      : 'glass-card text-slate-400 border-white/10'
                  }`}
                >
                  {cat === 'ALL' ? 'All Categories' : cat}
                </button>
              ))}
            </div>
          </div>

          <div className={`${mobileFiltersOpen ? 'flex' : 'hidden lg:flex'} gap-1.5 overflow-x-auto no-scrollbar items-center`}>
            {['ALL', 'Class 1', 'Class 2', 'Class 3', 'Class 4'].map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setReadinessFilter(cls)}
                className={`px-2.5 py-1 rounded-xl text-[10px] font-semibold border shrink-0 transition ${
                  readinessFilter === cls
                    ? 'gemini-btn border-transparent'
                    : 'glass-card text-slate-400 border-white/10'
                }`}
              >
                {cls === 'ALL' ? 'All Readiness' : cls}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setAllergyOnly((v) => !v)}
              className={`px-2.5 py-1 rounded-xl text-[10px] font-bold border shrink-0 flex items-center gap-1 transition cursor-pointer ${
                allergyOnly
                  ? 'bg-rose-500/25 text-rose-200 border-rose-400/50'
                  : 'glass-card text-slate-400 border-white/10'
              }`}
            >
              <AlertTriangle className="w-3 h-3 text-rose-400" />
              Allergy / Risk Only
            </button>
          </div>
        </div>
      </div>

      {/* Desktop Master-Detail Split View / Mobile Cards */}
      <div className="flex-1 min-h-0 lg:grid lg:grid-cols-12 lg:gap-3 lg:px-4 lg:py-2 overflow-hidden">
        {/* Left: Patient List */}
        <div className="h-full overflow-y-auto px-2.5 lg:px-0 py-2 lg:py-0 space-y-2 lg:col-span-5 no-scrollbar">
          {filtered.map((p) => {
            const isCurrent = p.id === liveDetail?.id;
            const totalLogs =
              Object.values(p.teeth).reduce((acc, t) => acc + t.logs.length, 0) +
              p.soapNotes.length +
              (p.snapshots?.length ?? 0) +
              (p.photos?.length ?? 0) +
              (p.specialtyRecords?.length ?? 0);

            return (
              <div
                key={p.id}
                onClick={() => setActivePatient(p.id)}
                className={`p-3 rounded-2xl border transition cursor-pointer ${
                  isCurrent
                    ? 'glass-card-glow border-sky-400/50'
                    : 'glass-card border-white/10 hover:border-white/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-[11px] font-extrabold shrink-0 border ${
                        (p.category ?? 'RBA Personnel') === 'Public'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                          : 'bg-sky-500/15 text-sky-300 border-sky-400/35'
                      }`}
                    >
                      {p.name
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-slate-100">
                          {p.rank ? `${p.rank} ` : ''}
                          {p.name}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                            (p.category ?? 'RBA Personnel') === 'Public'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-sky-500/15 text-sky-300'
                          }`}
                        >
                          {p.category === 'Public' ? 'Public' : p.serviceNo}
                        </span>
                      </div>
                      <p className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                        CID: {p.cid} • {p.phone}
                      </p>
                      <p className="text-[11px] text-slate-400 truncate">
                        {p.unit} • {p.age}y/{p.gender} • Blood {p.bloodGroup}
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

                {p.allergies.length > 0 && (
                  <div className="mt-2 flex items-center gap-1 text-[10px] text-rose-300 bg-rose-500/12 border border-rose-500/25 px-2 py-1 rounded-lg">
                    <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                    <span>Allergy: {p.allergies.join(', ')}</span>
                  </div>
                )}

                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openPatientIn3D(p.id);
                    }}
                    className="flex-1 py-1.5 rounded-xl gemini-btn font-bold text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition"
                  >
                    <Box className="w-3.5 h-3.5" />
                    3D Chart
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePatient(p.id);
                      setMobileDetailOpen(true);
                    }}
                    className="lg:hidden flex-1 py-1.5 rounded-xl glass-card text-slate-200 font-semibold text-[11px] flex items-center justify-center gap-1.5 active:scale-95 transition"
                  >
                    <FileText className="w-3.5 h-3.5 text-sky-300" />
                    Patient 360 ({totalLogs})
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop Right: Always-Open Enterprise Patient 360 File */}
        <aside className="hidden lg:flex lg:flex-col lg:col-span-7 glass-card rounded-3xl p-4 overflow-hidden">
          {liveDetail && (
            <>
              <div className="space-y-3 pb-3 mb-3 border-b border-white/10 shrink-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl gemini-btn flex items-center justify-center text-sm font-extrabold shrink-0">
                      {liveDetail.name
                        .split(' ')
                        .slice(0, 2)
                        .map((w) => w[0])
                        .join('')}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-base font-extrabold gemini-text truncate">
                          {liveDetail.rank} {liveDetail.name}
                        </h2>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-200">
                          {liveDetail.bloodGroup} • {liveDetail.age}y/{liveDetail.gender}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-mono text-slate-400 flex-wrap">
                        <span>CID: {liveDetail.cid}</span>
                        <span>• {liveDetail.serviceNo}</span>
                        <span>• {liveDetail.unit}</span>
                        <a
                          href={`tel:${liveDetail.phone}`}
                          className="inline-flex items-center gap-1 text-sky-300 hover:underline"
                        >
                          <Phone className="w-3 h-3" />
                          {liveDetail.phone}
                        </a>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={openQuickLog}
                      className="px-3 py-1.5 rounded-xl gemini-gold-btn text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <ClipboardPlus className="w-3.5 h-3.5" />
                      + Log Visit
                    </button>
                    <button
                      type="button"
                      onClick={() => openPatientIn3D(liveDetail.id)}
                      className="px-3 py-1.5 rounded-xl gemini-btn text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Box className="w-3.5 h-3.5" />
                      Open 3D Chart
                    </button>
                  </div>
                </div>

                {/* Clinical Safety Alerts & 360 Summary */}
                {(liveDetail.allergies.length > 0 || liveDetail.systemicConditions.length > 0) && (
                  <div className="flex flex-wrap gap-2">
                    {liveDetail.allergies.length > 0 && (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-rose-500/15 border border-rose-400/35 text-[11px] font-bold text-rose-300">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        Allergies: {liveDetail.allergies.join(', ')}
                      </div>
                    )}
                    {liveDetail.systemicConditions.length > 0 && (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-400/35 text-[11px] font-bold text-amber-300">
                        <HeartPulse className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        Systemic: {liveDetail.systemicConditions.join(', ')}
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="px-2 py-1.5 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-[10px] text-slate-400">Teeth Findings</p>
                    <p className="text-xs font-extrabold text-sky-300">
                      {Object.values(liveDetail.teeth).filter((t) => t.status !== 'healthy').length}
                    </p>
                  </div>
                  <div className="px-2 py-1.5 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-[10px] text-slate-400">Clinical Logs</p>
                    <p className="text-xs font-extrabold text-white">
                      {allToothLogs.length + liveDetail.soapNotes.length}
                    </p>
                  </div>
                  <div className="px-2 py-1.5 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-[10px] text-slate-400">Prescriptions</p>
                    <p className="text-xs font-extrabold text-emerald-300">
                      {liveDetail.prescriptions.length}
                    </p>
                  </div>
                  <div className="px-2 py-1.5 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-[10px] text-slate-400">X-Rays / Photos</p>
                    <p className="text-xs font-extrabold text-amber-300">
                      {liveDetail.radiographs.length + (liveDetail.photos?.length ?? 0) + allToothPhotos.length}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto pr-1 no-scrollbar">
                {renderMasterFileBody()}
              </div>
            </>
          )}
        </aside>
      </div>

      {/* Mobile Native Full-Screen Patient 360 Slide-Over */}
      {mobileDetailOpen && liveDetail && (
        <div className="fixed inset-0 z-40 lg:hidden aurora-bg dot-grid flex flex-col">
          <div className="shrink-0 glass-panel border-x-0 border-t-0 px-3.5 py-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMobileDetailOpen(false)}
              className="px-2.5 py-1.5 rounded-xl glass-card text-xs font-bold text-slate-200 flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
            <div className="min-w-0 flex-1 text-center">
              <p className="text-xs font-extrabold text-white truncate">
                {liveDetail.rank} {liveDetail.name}
              </p>
              <p className="text-[10px] text-slate-400 truncate">
                CID: {liveDetail.cid} • {liveDetail.bloodGroup}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={openQuickLog}
                className="px-2.5 py-1.5 rounded-xl gemini-gold-btn text-[11px] font-bold"
              >
                + Log
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileDetailOpen(false);
                  openPatientIn3D(liveDetail.id);
                }}
                className="px-2.5 py-1.5 rounded-xl gemini-btn text-[11px] font-bold"
              >
                3D
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 no-scrollbar">
            {(liveDetail.allergies.length > 0 || liveDetail.systemicConditions.length > 0) && (
              <div className="flex flex-wrap gap-1.5">
                {liveDetail.allergies.length > 0 && (
                  <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-500/15 border border-rose-400/35 text-[11px] font-bold text-rose-300">
                    <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    Allergies: {liveDetail.allergies.join(', ')}
                  </div>
                )}
                {liveDetail.systemicConditions.length > 0 && (
                  <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/15 border border-amber-400/35 text-[11px] font-bold text-amber-300">
                    <HeartPulse className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    Systemic: {liveDetail.systemicConditions.join(', ')}
                  </div>
                )}
              </div>
            )}
            {renderMasterFileBody()}
          </div>
        </div>
      )}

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
                    : 'bg-slate-900 text-slate-400 border-slate-700'
                }`}
              >
                {cat === 'Public' ? 'Public / Civilian' : cat}
              </button>
            ))}
          </div>

          {category !== 'Public' && (
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">Rank</label>
                <select
                  value={rank}
                  onChange={(e) => setRank(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
                >
                  {['Maj.', 'Capt.', 'Lt.', 'Sub.', 'Hav.', 'Nk.', 'Sep.', 'Family'].map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-span-2">
                <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                  RBA Service No.
                </label>
                <input
                  type="text"
                  required
                  placeholder="RBA-40912"
                  value={serviceNo}
                  onChange={(e) => setServiceNo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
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
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
            />
            <input
              type="text"
              required={category === 'Public'}
              placeholder="Phone (+975 ...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
            />
          </div>

          <input
            type="text"
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
          />

          <input
            type="text"
            placeholder={category === 'Public' ? 'Address / Dzongkhag' : 'Unit / Wing'}
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
          />

          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              placeholder="Age"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
            />
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value as 'M' | 'F')}
              className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
            >
              <option value="M">Male</option>
              <option value="F">Female</option>
            </select>
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className="px-2.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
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
            className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-100"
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
