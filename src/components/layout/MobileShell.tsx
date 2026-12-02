import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Box,
  Building2,
  CalendarDays,
  Camera,
  ClipboardPlus,
  FlaskConical,
  Inbox,
  LayoutDashboard,
  Monitor,
  Moon,
  Pill,
  Shield,
  Sun,
  UserCheck,
  Users,
  Stethoscope,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { AccountMenu } from '../clinical/AccountMenu';
import { GlobalSearchBar } from '../clinical/GlobalSearchBar';
import { MessagesInboxSheet } from '../clinical/MessagesInboxSheet';
import type { AppTab, DentalDepartment, ThemeMode, UserRole } from '../../types/dental';

const DOCTOR_DEPARTMENTS: DentalDepartment[] = [
  'Endodontics',
  'Oral Surgery (OMFS)',
  'Prosthodontics',
  'Orthodontics',
  'Implantology',
  'Periodontics',
  'Pediatric & Family',
  'Restorative',
  'Oral Radiology',
  'Military Readiness',
];

interface MobileShellProps {
  children: React.ReactNode;
}

const ROLE_TABS: Record<
  UserRole,
  Array<{ id: AppTab; label: string; icon: React.FC<{ className?: string }> }>
> = {
  doctor: [
    { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
    { id: 'schedule', label: 'Schedule', icon: CalendarDays },
    { id: 'chart', label: '3D Chart', icon: Box },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'clinic', label: 'Depts', icon: Stethoscope },
    { id: 'lab', label: 'Lab', icon: FlaskConical },
  ],
  nurse: [
    { id: 'schedule', label: 'Schedule', icon: CalendarDays },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'chart', label: '3D Chart', icon: Box },
    { id: 'lab', label: 'Lab', icon: FlaskConical },
    { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
    { id: 'clinic', label: 'Depts', icon: Stethoscope },
  ],
  lab: [
    { id: 'lab', label: 'Lab Queue', icon: FlaskConical },
    { id: 'patients', label: 'Patients', icon: Users },
  ],
  pharmacy: [
    { id: 'pharmacy', label: 'Pharmacy', icon: Pill },
    { id: 'patients', label: 'Patients', icon: Users },
  ],
  patient: [
    { id: 'portal', label: 'My Portal', icon: UserCheck },
    { id: 'chart', label: 'My 3D Teeth', icon: Box },
  ],
  superadmin: [
    { id: 'admin', label: 'Admin', icon: Shield },
    { id: 'dashboard', label: 'Today', icon: LayoutDashboard },
    { id: 'lab', label: 'Lab', icon: FlaskConical },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'pharmacy', label: 'Pharmacy', icon: Pill },
  ],
};

const ROLE_OPTIONS: Array<{ id: UserRole; label: string }> = [
  { id: 'doctor', label: 'Doctor' },
  { id: 'nurse', label: 'Nurse' },
  { id: 'lab', label: 'Lab Tech' },
  { id: 'patient', label: 'Patient' },
  { id: 'pharmacy', label: 'Pharmacy' },
  { id: 'superadmin', label: 'SuperAdmin' },
];

export const MobileShell: React.FC<MobileShellProps> = ({ children }) => {
  const currentRole = useDentalStore((s) => s.currentRole);
  const switchRole = useDentalStore((s) => s.switchRole);
  const themeMode = useDentalStore((s) => s.themeMode);
  const setThemeMode = useDentalStore((s) => s.setThemeMode);
  const activeTab = useDentalStore((s) => s.activeTab);
  const setActiveTab = useDentalStore((s) => s.setActiveTab);
  const patients = useDentalStore((s) => s.patients);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const appointments = useDentalStore((s) => s.appointments);
  const openPhotoSheet = useDentalStore((s) => s.openPhotoSheet);
  const openQuickLog = useDentalStore((s) => s.openQuickLog);
  const selectedDepartment = useDentalStore((s) => s.selectedDepartment);
  const setClinicTool = useDentalStore((s) => s.setClinicTool);
  const labOrders = useDentalStore((s) => s.labOrders);
  const messages = useDentalStore((s) => s.messages);
  const [inboxOpen, setInboxOpen] = useState(false);
  const pendingLabReviewCount = labOrders.filter((o) => o.status === 'results-entered').length;
  const unreadInboxCount = messages.filter(
    (m) => !m.read && (m.toRole === currentRole || m.toRole === 'all' || currentRole === 'superadmin')
  ).length;

  const visibleTabs = ROLE_TABS[currentRole] ?? ROLE_TABS.doctor;

  const cycleTheme = () => {
    const order: ThemeMode[] = ['system', 'dark', 'light'];
    const next = order[(order.indexOf(themeMode) + 1) % order.length];
    setThemeMode(next);
  };

  const ThemeIcon = themeMode === 'light' ? Sun : themeMode === 'dark' ? Moon : Monitor;
  const activePatient = patients.find((p) => p.id === activePatientId) ?? patients[0];
  const activeQueueCount = appointments.filter(
    (a) => a.status === 'checked-in' || a.status === 'in-chair'
  ).length;

  const hasAlerts =
    activePatient &&
    (activePatient.allergies.length > 0 || activePatient.systemicConditions.length > 0);

  const initials = activePatient
    ? activePatient.name
        .split(' ')
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
    : 'RB';

  const pharmacyMode = currentRole === 'pharmacy';
  const patientMode = currentRole === 'patient';
  const roleAccent = pharmacyMode
    ? 'var(--os-pharmacy-green)'
    : patientMode
      ? '#2f3e34'
      : 'var(--os-ink)';

  return (
    <div
      className="h-[100dvh] w-full flex flex-col lg:flex-row overflow-hidden relative"
      style={{
        background: pharmacyMode ? 'var(--os-paper-mint)' : 'var(--os-paper)',
        color: 'var(--os-ink)',
      }}
    >
      {/* Pacely / Vialo / Carevo icon rail (desktop) */}
      <aside className="os-rail hidden lg:flex lg:flex-col items-center py-4 gap-3 shrink-0 z-20">
        <div
          className="os-mark"
          style={
            pharmacyMode
              ? { background: 'var(--os-pharmacy-green)' }
              : patientMode
                ? { background: '#2f3e34' }
                : undefined
          }
          title="Hospital Management"
        >
          <span className="text-sm font-extrabold tracking-tight">HM</span>
        </div>

        <nav className="flex flex-col items-center gap-1.5 mt-2 flex-1">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                title={tab.label}
                aria-label={tab.label}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`os-rail-btn relative cursor-pointer ${isActive ? 'is-active' : ''}`}
              >
                <Icon className="w-[18px] h-[18px]" />
                {tab.id === 'schedule' && activeQueueCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--os-coral)] text-[9px] font-extrabold text-white flex items-center justify-center">
                    {activeQueueCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2 pb-1">
          <select
            aria-label="Role Portal"
            value={currentRole}
            onChange={(e) => switchRole(e.target.value as UserRole)}
            className="w-11 text-[9px] font-bold rounded-lg border border-[var(--os-line)] bg-[var(--os-panel)] px-0.5 py-1 text-center focus:outline-none"
            title="Role"
          >
            {ROLE_OPTIONS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label.slice(0, 3)}
              </option>
            ))}
          </select>
          {activePatient && (
            <button
              type="button"
              onClick={() =>
                setActiveTab(currentRole === 'patient' ? 'portal' : 'patients')
              }
              className="w-10 h-10 rounded-xl bg-[var(--os-panel)] border border-[var(--os-line)] text-[11px] font-extrabold text-[var(--os-ink)] shadow-[var(--os-shadow)] cursor-pointer"
              title={activePatient.name}
            >
              {initials}
            </button>
          )}
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="relative z-40 shrink-0 px-3 lg:px-4 py-1.5 border-b border-[var(--os-line)] bg-[var(--os-paper)]">
          <div className="flex items-center justify-between gap-2">
            {/* Mobile-only brand — desktop rail already has the mark + nav */}
            <div className="flex items-center gap-2 min-w-0 shrink-0 lg:hidden">
              <div
                className="os-mark shrink-0"
                style={
                  pharmacyMode
                    ? { background: 'var(--os-pharmacy-green)', width: 36, height: 36 }
                    : patientMode
                      ? { background: '#2f3e34', width: 36, height: 36 }
                      : { width: 36, height: 36 }
                }
                aria-hidden
              >
                <span className="text-[11px] font-extrabold">HM</span>
              </div>
              <select
                aria-label="Role Portal"
                value={currentRole}
                onChange={(e) => switchRole(e.target.value as UserRole)}
                className="appearance-none bg-transparent border-0 p-0 text-[13px] font-extrabold text-[var(--os-ink)] focus:outline-none cursor-pointer"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            <GlobalSearchBar />

            <div className="flex items-center gap-1.5 min-w-0 justify-end">
              {(currentRole === 'doctor' || currentRole === 'nurse') && (
                <div
                  className="hidden md:flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--os-panel)] border border-[var(--os-line)] shadow-[var(--os-shadow)] shrink-0"
                  title="Active Department"
                >
                  <Building2 className="w-3.5 h-3.5 text-[var(--os-coral)] shrink-0" />
                  <select
                    aria-label="Active Department"
                    value={selectedDepartment}
                    onChange={(e) => {
                      const dept = e.target.value as DentalDepartment;
                      setClinicTool(dept === 'Orthodontics' ? 'ortho' : 'departments', dept);
                    }}
                    className="bg-transparent border-0 p-0 text-[11px] font-bold text-[var(--os-ink)] focus:outline-none cursor-pointer max-w-[130px] truncate"
                  >
                    {DOCTOR_DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              {(currentRole === 'doctor' || currentRole === 'nurse') && pendingLabReviewCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('dashboard')}
                  title={`${pendingLabReviewCount} Lab Report(s) ready for Doctor review`}
                  className="px-2 py-1 rounded-full bg-[#fef3c7] border border-[#f59e0b]/40 text-[#92400e] text-[10px] font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer animate-pulse"
                >
                  <Bell className="w-3 h-3" />
                  <span>{pendingLabReviewCount} Lab</span>
                </button>
              )}
              {(currentRole === 'doctor' || currentRole === 'nurse') && (
                <button
                  type="button"
                  onClick={openQuickLog}
                  title="Log Finding, Symptom, Tx, Rx, or Photo"
                  className="os-btn-primary text-[11px] flex items-center gap-1 active:scale-95 shrink-0"
                >
                  <ClipboardPlus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">New</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setInboxOpen(true)}
                aria-label="Clinical Inbox & Messages"
                title="Clinical Inbox & Messages"
                className="os-rail-btn w-9 h-9 cursor-pointer relative"
              >
                <Inbox className="w-4 h-4" />
                {unreadInboxCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[var(--os-coral)] text-[8px] font-bold text-white flex items-center justify-center">
                    {unreadInboxCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={cycleTheme}
                aria-label={`Theme: ${themeMode}`}
                title={`Theme: ${themeMode.toUpperCase()}`}
                className="os-rail-btn w-9 h-9 cursor-pointer"
              >
                <ThemeIcon className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={openPhotoSheet}
                aria-label="Clinical Photo Studio"
                className="os-rail-btn w-9 h-9 cursor-pointer relative"
              >
                <Camera className="w-4 h-4" />
                {(activePatient?.photos?.length ?? 0) > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-[var(--os-coral)] text-[8px] font-bold text-white flex items-center justify-center">
                    {activePatient?.photos?.length}
                  </span>
                )}
              </button>

              {hasAlerts && activePatient && (
                <span
                  title={`Allergy: ${activePatient.allergies.join(', ')} ${activePatient.systemicConditions.join(', ')}`}
                  className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#fde8e6] text-[10px] text-[var(--os-bad)] font-bold max-w-[180px] truncate shrink-0"
                >
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  <span className="truncate">
                    {activePatient.allergies[0] ?? activePatient.systemicConditions[0]}
                  </span>
                </span>
              )}

              {activePatient && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(currentRole === 'patient' ? 'portal' : 'patients')
                  }
                  className={`hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[var(--os-panel)] border active:scale-95 transition max-w-[140px] cursor-pointer ${
                    hasAlerts ? 'border-[var(--os-bad)]/40' : 'border-[var(--os-line)]'
                  }`}
                >
                  <div className="w-6 h-6 rounded-full bg-[var(--os-tile-1)] flex items-center justify-center text-[10px] font-extrabold shrink-0">
                    {initials}
                  </div>
                  <div className="text-right min-w-0">
                    <p className="text-[11px] font-semibold truncate text-[var(--os-ink)] leading-tight">
                      {activePatient.rank ? `${activePatient.rank} ` : ''}
                      {activePatient.name.split(' ')[0]}
                    </p>
                    <p className="text-[9px] text-[var(--os-ink-soft)] font-mono truncate leading-tight">
                      CID {(activePatient.cid ?? activePatient.serviceNo).slice(-4)}
                    </p>
                  </div>
                </button>
              )}

              <AccountMenu />
            </div>
          </div>
        </header>

        <main className="flex-1 min-h-0 overflow-hidden relative">
          <div key={`${currentRole}-${activeTab}`} className="h-full os-page-enter">
            {children}
          </div>
        </main>

        {/* Mobile floating dock — Pacely / Carevo / Vialo capsule */}
        <nav className="lg:hidden shrink-0 px-2.5 pb-2.5 pt-1 z-20">
          <div
            className="os-dock-float rounded-2xl p-1 grid gap-1 border border-[var(--os-line)] bg-[var(--os-panel)]/95 backdrop-blur-md"
            style={{ gridTemplateColumns: `repeat(${visibleTabs.length}, minmax(0, 1fr))` }}
          >
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  style={isActive ? { background: roleAccent, color: '#ffffff' } : undefined}
                  className={`relative flex flex-col items-center justify-center min-h-[48px] py-1.5 rounded-xl transition-all duration-200 active:scale-95 cursor-pointer ${
                    isActive
                      ? 'shadow-sm font-bold'
                      : 'text-[var(--os-ink-soft)] hover:text-[var(--os-ink)]'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    {tab.id === 'schedule' && activeQueueCount > 0 && (
                      <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[var(--os-coral)] text-[9px] font-extrabold text-white flex items-center justify-center">
                        {activeQueueCount}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] font-bold mt-0.5 truncate max-w-full px-0.5">
                    {tab.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
      <MessagesInboxSheet open={inboxOpen} onClose={() => setInboxOpen(false)} />
    </div>
  );
};
