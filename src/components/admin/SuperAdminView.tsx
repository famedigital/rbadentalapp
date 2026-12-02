import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Award,
  Building2,
  CheckCircle2,
  KeyRound,
  Layers,
  Plus,
  QrCode,
  RefreshCw,
  Shield,
  UserPlus,
  Users,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import type { DepartmentConfig, UserRole } from '../../types/dental';

export const SuperAdminView: React.FC = () => {
  const staff = useDentalStore((s) => s.staff);
  const qrDoors = useDentalStore((s) => s.qrDoors);
  const patients = useDentalStore((s) => s.patients);
  const appointments = useDentalStore((s) => s.appointments);
  const hospitals = useDentalStore((s) => s.hospitals);
  const activeHospitalId = useDentalStore((s) => s.activeHospitalId);
  const departments = useDentalStore((s) => s.departments);
  const staffAccounts = useDentalStore((s) => s.staffAccounts);

  const toggleStaffDuty = useDentalStore((s) => s.toggleStaffDuty);
  const checkInViaQr = useDentalStore((s) => s.checkInViaQr);
  const resetDemoData = useDentalStore((s) => s.resetDemoData);
  const setActiveHospital = useDentalStore((s) => s.setActiveHospital);
  const addHospitalTenant = useDentalStore((s) => s.addHospitalTenant);
  const addBranchToTenant = useDentalStore((s) => s.addBranchToTenant);
  const addDepartmentConfig = useDentalStore((s) => s.addDepartmentConfig);
  const createStaffAccount = useDentalStore((s) => s.createStaffAccount);

  const [tab, setTab] = useState<'tenants' | 'departments' | 'users' | 'performance' | 'qrmgt'>('users');
  const [scanPatientId, setScanPatientId] = useState(patients[0]?.id ?? '');
  const [toast, setToast] = useState<string | null>(null);

  // New Hospital / Branch state
  const [hospName, setHospName] = useState('');
  const [hospCode, setHospCode] = useState('');
  const [hospCity, setHospCity] = useState('Thimphu');
  const [hospBranch, setHospBranch] = useState('');
  const [newBranchName, setNewBranchName] = useState('');

  // New Department state
  const [deptName, setDeptName] = useState('');
  const [deptMother, setDeptMother] = useState('Dental & Maxillofacial Wing');
  const [deptCat, setDeptCat] = useState<DepartmentConfig['category']>('Clinical');

  // New User & Credentials state
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState<UserRole>('doctor');
  const [userEmail, setUserEmail] = useState('');
  const [userPin, setUserPin] = useState('1234');
  const [userMother, setUserMother] = useState('Dental & Maxillofacial Wing');
  const [userSpec, setUserSpec] = useState('Endodontics');
  const [userHospId, setUserHospId] = useState(activeHospitalId);
  const [userBranch, setUserBranch] = useState(hospitals[0]?.branches[0] ?? 'Main Wing');

  const totalTreated = staff.reduce((acc, s) => acc + s.patientsTreated, 0);
  const totalProcedures = staff.reduce((acc, s) => acc + s.proceduresLogged, 0);
  const totalCalls = staff.reduce((acc, s) => acc + s.callsScheduled, 0);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleTestScan = (qrCode: string) => {
    if (!scanPatientId) return;
    showToast(checkInViaQr(scanPatientId, qrCode));
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !userEmail.trim()) return;
    createStaffAccount({
      name: userName.trim(),
      role: userRole,
      loginEmail: userEmail.trim(),
      loginPin: userPin.trim() || '1234',
      motherDept: userMother,
      specializedDept: userSpec,
      hospitalId: userHospId,
      branchName: userBranch,
      onDuty: true,
    });
    showToast(`Created ${userRole.toUpperCase()} account for ${userName.trim()} (${userEmail.trim()})`);
    setUserName('');
    setUserEmail('');
  };

  const handleCreateTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospName.trim() || !hospCode.trim()) return;
    addHospitalTenant({
      name: hospName.trim(),
      code: hospCode.trim().toUpperCase(),
      city: hospCity.trim() || 'Thimphu',
      branches: [hospBranch.trim() || 'Main Hospital Wing'],
    });
    showToast(`Hospital tenant "${hospName.trim()}" created.`);
    setHospName('');
    setHospCode('');
    setHospBranch('');
  };

  const handleCreateDept = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName.trim()) return;
    addDepartmentConfig({
      name: deptName.trim(),
      motherDept: deptMother.trim() || 'Clinical Services',
      category: deptCat,
      active: true,
    });
    showToast(`Department "${deptName.trim()}" added.`);
    setDeptName('');
  };

  const activeHospital = hospitals.find((h) => h.id === activeHospitalId) ?? hospitals[0];

  return (
    <div className="h-full flex flex-col">
      {/* Compact Header */}
      <div className="shrink-0 px-3.5 lg:px-5 pt-2.5 pb-2 space-y-2 border-b border-[var(--os-line)] bg-[var(--os-paper)]">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#1b1a18] text-white flex items-center justify-center shrink-0">
              <Shield className="w-4 h-4 text-[#a4d66a]" />
            </div>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold text-[var(--os-ink)] leading-tight">
                Multi-Tenant SuperAdmin Control Center
              </h1>
              <p className="text-[11px] text-[var(--os-ink-soft)]">
                Active Tenant: <strong>{activeHospital?.name}</strong> ({activeHospital?.code}) · Credentials, Hospitals, Branches &amp; Depts
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              resetDemoData();
              showToast('All hospital data reset to default');
            }}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-[10px] font-bold text-[var(--os-ink)] flex items-center gap-1 cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            Reset All
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'users' as const, label: `Users & Logins (${staffAccounts.length})`, icon: UserPlus },
            { id: 'tenants' as const, label: `Hospitals & Branches (${hospitals.length})`, icon: Building2 },
            { id: 'departments' as const, label: `Departments & Lab (${departments.length})`, icon: Layers },
            { id: 'performance' as const, label: `Performance (${staff.length})`, icon: Users },
            { id: 'qrmgt' as const, label: `Door QR (${qrDoors.length})`, icon: QrCode },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 border shrink-0 cursor-pointer transition ${
                  active
                    ? 'bg-[#1b1a18] text-white border-transparent'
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

      {toast && (
        <div className="mx-4 mt-2 px-3 py-2 rounded-xl bg-[#dcfce7] border border-[#22c55e]/40 text-xs font-semibold text-[#166534] flex items-center gap-2 shrink-0">
          <CheckCircle2 className="w-4 h-4 text-[#166534] shrink-0" />
          {toast}
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3.5 lg:px-5 py-3 space-y-3 no-scrollbar">
        {/* TAB 1: CREATE USERS & LOGIN CREDENTIALS */}
        {tab === 'users' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 os-page-enter">
            <form onSubmit={handleCreateUser} className="lg:col-span-5 p-4 rounded-2xl glass-card space-y-2.5 text-xs h-fit">
              <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[var(--os-coral)]" />
                Create Staff / Patient Login Credentials
              </p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Full Name (e.g. Dr. Pema)"
                  className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                />
                <select
                  value={userRole}
                  onChange={(e) => setUserRole(e.target.value as UserRole)}
                  className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] font-bold"
                >
                  <option value="doctor">Doctor</option>
                  <option value="nurse">Nurse</option>
                  <option value="lab">Lab Technician</option>
                  <option value="pharmacy">Pharmacist</option>
                  <option value="patient">Patient</option>
                  <option value="superadmin">SuperAdmin</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="Login Email / ID"
                  className="col-span-2 px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                />
                <input
                  type="text"
                  required
                  value={userPin}
                  onChange={(e) => setUserPin(e.target.value)}
                  placeholder="PIN / Pass"
                  className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={userMother}
                  onChange={(e) => setUserMother(e.target.value)}
                  placeholder="Mother Dept"
                  className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                />
                <input
                  type="text"
                  value={userSpec}
                  onChange={(e) => setUserSpec(e.target.value)}
                  placeholder="Specialized Dept"
                  className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={userHospId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setUserHospId(nextId);
                    const h = hospitals.find((x) => x.id === nextId);
                    if (h?.branches[0]) setUserBranch(h.branches[0]);
                  }}
                  className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                >
                  {hospitals.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={userBranch}
                  onChange={(e) => setUserBranch(e.target.value)}
                  placeholder="Branch Name"
                  className="px-2.5 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1b1a18] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Provision Account &amp; Credentials
              </button>
            </form>

            <div className="lg:col-span-7 space-y-2">
              <p className="text-xs font-extrabold text-[var(--os-ink)]">
                Active Accounts &amp; Credentials ({staffAccounts.length})
              </p>
              {staffAccounts.map((acc) => {
                const hosp = hospitals.find((h) => h.id === acc.hospitalId);
                return (
                  <div
                    key={acc.id}
                    className="p-3 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-extrabold text-[var(--os-ink)]">{acc.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#e0e7ff] text-[#3730a3] text-[9px] font-bold uppercase">
                          {acc.role}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--os-ink-soft)]">
                        {acc.motherDept} → <strong className="text-[var(--os-ink)]">{acc.specializedDept}</strong> · {hosp?.code} ({acc.branchName})
                      </p>
                    </div>
                    <div className="text-right font-mono text-[10px] bg-[var(--os-card-2)] px-2.5 py-1.5 rounded-xl border border-[var(--os-line)]">
                      <p className="font-bold text-[var(--os-ink)]">{acc.loginEmail}</p>
                      <p className="text-[#92400e]">PIN: {acc.loginPin}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: MULTI-TENANT HOSPITALS & BRANCHES */}
        {tab === 'tenants' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 os-page-enter">
            <form onSubmit={handleCreateTenant} className="lg:col-span-5 p-4 rounded-2xl glass-card space-y-2.5 text-xs h-fit">
              <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-[var(--os-coral)]" />
                Setup New Hospital / Multi-Tenant Org
              </p>
              <input
                type="text"
                required
                value={hospName}
                onChange={(e) => setHospName(e.target.value)}
                placeholder="Hospital Name (e.g. Eastern Regional Referral)"
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={hospCode}
                  onChange={(e) => setHospCode(e.target.value)}
                  placeholder="Tenant Code (e.g. ERRH)"
                  className="px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] font-mono"
                />
                <input
                  type="text"
                  value={hospCity}
                  onChange={(e) => setHospCity(e.target.value)}
                  placeholder="City / Dzongkhag"
                  className="px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
                />
              </div>
              <input
                type="text"
                value={hospBranch}
                onChange={(e) => setHospBranch(e.target.value)}
                placeholder="Primary Branch Name"
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1b1a18] text-white font-bold text-xs cursor-pointer"
              >
                Create Hospital Tenant
              </button>
            </form>

            <div className="lg:col-span-7 space-y-2.5">
              {hospitals.map((h) => {
                const isActive = h.id === activeHospitalId;
                return (
                  <div
                    key={h.id}
                    className={`p-4 rounded-2xl glass-card space-y-2 ${isActive ? 'ring-2 ring-[#1b1a18]' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="px-2 py-0.5 rounded bg-[var(--os-card-2)] font-mono text-[10px] font-bold mr-2">
                          {h.code}
                        </span>
                        <span className="text-sm font-extrabold text-[var(--os-ink)]">{h.name}</span>
                        <p className="text-[11px] text-[var(--os-ink-soft)] mt-0.5">{h.city} · {h.branches.length} branches</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveHospital(h.id);
                          showToast(`Switched active tenant to ${h.name}`);
                        }}
                        className={`px-3 py-1.5 rounded-full text-[11px] font-bold cursor-pointer ${
                          isActive ? 'bg-[#dcfce7] text-[#166534]' : 'bg-[#1b1a18] text-white'
                        }`}
                      >
                        {isActive ? '✓ Active Tenant' : 'Switch Tenant'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {h.branches.map((b) => (
                        <span key={b} className="px-2.5 py-1 rounded-full bg-[var(--os-card-2)] border border-[var(--os-line)] text-[11px] font-semibold">
                          {b}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-1.5 pt-1">
                      <input
                        type="text"
                        value={newBranchName}
                        onChange={(e) => setNewBranchName(e.target.value)}
                        placeholder={`Add branch to ${h.code}...`}
                        className="flex-1 px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newBranchName.trim()) return;
                          addBranchToTenant(h.id, newBranchName.trim());
                          showToast(`Added branch "${newBranchName.trim()}"`);
                          setNewBranchName('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[var(--os-card-2)] border border-[var(--os-line)] text-xs font-bold cursor-pointer"
                      >
                        + Branch
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: DEPARTMENTS (CLINICAL, LAB, PHARMACY) */}
        {tab === 'departments' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 os-page-enter">
            <form onSubmit={handleCreateDept} className="lg:col-span-5 p-4 rounded-2xl glass-card space-y-2.5 text-xs h-fit">
              <p className="text-xs font-extrabold text-[var(--os-ink)] flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[var(--os-coral)]" />
                Create Department (Clinical / Lab / Pharmacy)
              </p>
              <input
                type="text"
                required
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                placeholder="Department Name (e.g. Microbiology Lab)"
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
              />
              <input
                type="text"
                value={deptMother}
                onChange={(e) => setDeptMother(e.target.value)}
                placeholder="Mother Wing (e.g. Diagnostic Services)"
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
              />
              <select
                value={deptCat}
                onChange={(e) => setDeptCat(e.target.value as DepartmentConfig['category'])}
                className="w-full px-3 py-2 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)]"
              >
                <option value="Clinical">Clinical Specialty</option>
                <option value="Lab">Laboratory &amp; Diagnostics</option>
                <option value="Pharmacy">Pharmacy &amp; Dispensary</option>
                <option value="Admin">Administration</option>
              </select>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1b1a18] text-white font-bold text-xs cursor-pointer"
              >
                Add Department
              </button>
            </form>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2.5 h-fit">
              {departments.map((d) => (
                <div key={d.id} className="p-3 rounded-2xl glass-card space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[var(--os-ink)]">{d.name}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#e0f2fe] text-[#075985] text-[9px] font-bold uppercase">
                      {d.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--os-ink-soft)]">Mother: {d.motherDept}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: STAFF PERFORMANCE */}
        {tab === 'performance' && (
          <div className="space-y-3 os-page-enter">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-[var(--os-ink-soft)]">Patients Treated</p>
                <p className="text-xl font-extrabold text-[var(--os-ink)]">{totalTreated}</p>
              </div>
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-[var(--os-ink-soft)]">Procedures</p>
                <p className="text-xl font-extrabold text-[var(--os-coral)]">{totalProcedures}</p>
              </div>
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-[var(--os-ink-soft)]">Nurse Calls</p>
                <p className="text-xl font-extrabold text-[#166534]">{totalCalls}</p>
              </div>
              <div className="p-3 rounded-2xl glass-card">
                <p className="text-[10px] uppercase text-[var(--os-ink-soft)]">Today Bookings</p>
                <p className="text-xl font-extrabold text-[#92400e]">{appointments.length}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {staff.map((member) => (
                <div
                  key={member.id}
                  className="p-3.5 rounded-2xl glass-card flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-[#92400e] shrink-0" />
                      <p className="text-xs font-extrabold text-[var(--os-ink)] truncate">
                        {member.name}
                      </p>
                    </div>
                    <p className="text-[10px] text-[var(--os-ink-soft)] mt-0.5">
                      {member.role} • {member.specialty}
                    </p>
                    <div className="flex gap-2 mt-1.5 text-[10px] font-mono">
                      <span className="text-[var(--os-coral)]">{member.patientsTreated} Pts</span>
                      <span className="text-[#166534]">{member.proceduresLogged} Tx</span>
                      <span className="text-[#92400e]">{member.callsScheduled} Calls</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStaffDuty(member.id)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-bold border shrink-0 cursor-pointer ${
                      member.onDuty
                        ? 'bg-[#dcfce7] text-[#166534] border-[#22c55e]/35'
                        : 'bg-[var(--os-card-2)] text-[var(--os-ink-soft)] border-[var(--os-line)]'
                    }`}
                  >
                    {member.onDuty ? 'On Duty' : 'Off Duty'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: DOOR QR MANAGEMENT */}
        {tab === 'qrmgt' && (
          <div className="space-y-3 os-page-enter">
            <div className="p-3 rounded-2xl glass-card flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs">
                <p className="font-bold text-[var(--os-ink)]">Patient Door QR Check-In Simulator</p>
                <p className="text-[10px] text-[var(--os-ink-soft)]">
                  Select a patient and tap Scan on any door QR to test instant arrival check-in.
                </p>
              </div>
              <select
                value={scanPatientId}
                onChange={(e) => setScanPatientId(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-xs text-[var(--os-ink)]"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.rank ? `${p.rank} ` : ''}
                    {p.name} ({p.cid})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {qrDoors.map((door) => (
                <div
                  key={door.id}
                  className="p-3.5 rounded-2xl glass-card flex flex-col items-center text-center space-y-2.5"
                >
                  <div className="p-2.5 rounded-2xl bg-white shadow-sm">
                    <QRCodeSVG value={`RBA-DENTAL-DOOR:${door.code}`} size={108} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-[var(--os-ink)]">{door.label}</p>
                    <p className="text-[10px] text-[var(--os-ink-soft)]">
                      {door.chair} • {door.department}
                    </p>
                    <p className="text-[10px] font-mono text-[#92400e] mt-0.5">
                      {door.scansToday} scans today
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTestScan(door.code)}
                    className="w-full py-2 rounded-xl gemini-gold-btn font-bold text-xs active:scale-95 cursor-pointer"
                  >
                    Simulate Patient Scan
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
