import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Award,
  CheckCircle2,
  QrCode,
  RefreshCw,
  Shield,
  Users,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';

export const SuperAdminView: React.FC = () => {
  const staff = useDentalStore((s) => s.staff);
  const qrDoors = useDentalStore((s) => s.qrDoors);
  const patients = useDentalStore((s) => s.patients);
  const appointments = useDentalStore((s) => s.appointments);
  const toggleStaffDuty = useDentalStore((s) => s.toggleStaffDuty);
  const checkInViaQr = useDentalStore((s) => s.checkInViaQr);
  const resetDemoData = useDentalStore((s) => s.resetDemoData);

  const [tab, setTab] = useState<'performance' | 'qrmgt'>('performance');
  const [scanPatientId, setScanPatientId] = useState(patients[0]?.id ?? '');
  const [toast, setToast] = useState<string | null>(null);

  const totalTreated = staff.reduce((acc, s) => acc + s.patientsTreated, 0);
  const totalProcedures = staff.reduce((acc, s) => acc + s.proceduresLogged, 0);
  const totalCalls = staff.reduce((acc, s) => acc + s.callsScheduled, 0);

  const handleTestScan = (qrCode: string) => {
    if (!scanPatientId) return;
    const msg = checkInViaQr(scanPatientId, qrCode);
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="shrink-0 glass-panel border-x-0 border-t-0 px-4 lg:px-6 pt-3 pb-2.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h1 className="text-sm font-bold text-[var(--os-ink)] flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-amber-400" />
              SuperAdmin Control Center
            </h1>
            <p className="text-[11px] text-[var(--os-ink-soft)]">
              Doctor & Nurse Performance • Department Control • Door QR Mgt
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetDemoData();
              setToast('All hospital data reset to default');
              setTimeout(() => setToast(null), 2200);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-[10px] font-semibold text-[var(--os-ink-2)] flex items-center gap-1 active:scale-95"
          >
            <RefreshCw className="w-3 h-3" />
            Reset All
          </button>
        </div>

        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab('performance')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border ${
              tab === 'performance'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-[var(--os-panel)] text-[var(--os-ink-soft)] border-slate-800'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Staff Performance ({staff.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('qrmgt')}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 border ${
              tab === 'qrmgt'
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-[var(--os-panel)] text-[var(--os-ink-soft)] border-slate-800'
            }`}
          >
            <QrCode className="w-3.5 h-3.5" />
            Door QR Mgt ({qrDoors.length})
          </button>
        </div>
      </div>

      {toast && (
        <div className="mx-4 mt-2.5 px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-xs font-semibold text-emerald-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          {toast}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 no-scrollbar">
        {tab === 'performance' ? (
          <>
            {/* Hospital KPI Summary */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
              <div className="p-3 rounded-2xl bg-[var(--os-panel)]/90 border border-slate-800">
                <p className="text-[10px] text-[var(--os-ink-soft)] uppercase font-bold">Total Treated</p>
                <p className="text-xl font-extrabold text-amber-300 mt-0.5">{totalTreated}</p>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--os-panel)]/90 border border-slate-800">
                <p className="text-[10px] text-[var(--os-ink-soft)] uppercase font-bold">Procedures Done</p>
                <p className="text-xl font-extrabold text-emerald-300 mt-0.5">{totalProcedures}</p>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--os-panel)]/90 border border-slate-800">
                <p className="text-[10px] text-[var(--os-ink-soft)] uppercase font-bold">Nurse Calls</p>
                <p className="text-xl font-extrabold text-[var(--os-coral)] mt-0.5">{totalCalls}</p>
              </div>
              <div className="p-3 rounded-2xl bg-[var(--os-panel)]/90 border border-slate-800">
                <p className="text-[10px] text-[var(--os-ink-soft)] uppercase font-bold">Active Bookings</p>
                <p className="text-xl font-extrabold text-[var(--os-ink)] mt-0.5">{appointments.length}</p>
              </div>
            </div>

            {/* Staff Performance Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {staff.map((st) => (
                <div
                  key={st.id}
                  className="p-3 rounded-2xl bg-[var(--os-panel)]/85 border border-slate-800 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-[var(--os-ink)]">{st.name}</span>
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 text-[9px] font-bold uppercase">
                          {st.role}
                        </span>
                      </div>
                      <p className="text-[10px] text-[var(--os-ink-soft)] mt-0.5">{st.specialty}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleStaffDuty(st.id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                        st.onDuty
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'bg-slate-800 text-[var(--os-ink-soft)] border-slate-700'
                      }`}
                    >
                      {st.onDuty ? 'On Duty' : 'Off Duty'}
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 text-center">
                    <div className="p-1.5 rounded-lg bg-[var(--os-panel)] border border-slate-800">
                      <p className="text-xs font-bold text-[var(--os-ink)]">{st.patientsTreated}</p>
                      <p className="text-[9px] text-[var(--os-ink-soft)]">Treated</p>
                    </div>
                    <div className="p-1.5 rounded-lg bg-[var(--os-panel)] border border-slate-800">
                      <p className="text-xs font-bold text-emerald-300">{st.proceduresLogged}</p>
                      <p className="text-[9px] text-[var(--os-ink-soft)]">Procs</p>
                    </div>
                    <div className="p-1.5 rounded-lg bg-[var(--os-panel)] border border-slate-800">
                      <p className="text-xs font-bold text-[var(--os-coral)]">{st.callsScheduled}</p>
                      <p className="text-[9px] text-[var(--os-ink-soft)]">Calls</p>
                    </div>
                    <div className="p-1.5 rounded-lg bg-[var(--os-panel)] border border-slate-800">
                      <p className="text-xs font-bold text-amber-300 flex items-center justify-center gap-0.5">
                        <Award className="w-3 h-3" />
                        {st.rating}
                      </p>
                      <p className="text-[9px] text-[var(--os-ink-soft)]">Score</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-3">
            {/* Simulate Door QR Scan Bar */}
            <div className="p-3 rounded-2xl bg-[var(--os-panel)]/90 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-amber-300">
                  Door QR Check-In Kiosk / Print Center
                </p>
                <p className="text-[10px] text-[var(--os-ink-soft)]">
                  Paste these QR codes at each clinic door. Patients scan to mark arrival at hospital.
                </p>
              </div>
              <select
                value={scanPatientId}
                onChange={(e) => setScanPatientId(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-slate-700 text-xs text-[var(--os-ink)]"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    Test Scan: {p.rank} {p.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Door QR Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {qrDoors.map((door) => (
                <div
                  key={door.id}
                  className="p-3.5 rounded-2xl bg-[var(--os-panel)]/85 border border-slate-800 flex flex-col items-center text-center space-y-2.5"
                >
                  <div className="p-2.5 rounded-2xl bg-white">
                    <QRCodeSVG value={door.code} size={112} level="M" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[var(--os-ink)]">{door.label}</p>
                    <p className="text-[10px] text-[var(--os-ink-soft)]">
                      {door.department} • {door.chair}
                    </p>
                    <p className="text-[10px] font-mono text-amber-300 mt-0.5">
                      {door.code} • {door.scansToday} scans today
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTestScan(door.code)}
                    className="w-full py-2 rounded-xl bg-amber-500 text-slate-950 font-bold text-[11px] active:scale-95 transition"
                  >
                    Simulate Patient QR Scan
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
