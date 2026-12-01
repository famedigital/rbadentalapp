import React from 'react';
import {
  AlertTriangle,
  Box,
  CalendarDays,
  Camera,
  ChevronDown,
  ClipboardPlus,
  LayoutDashboard,
  Monitor,
  Moon,
  Pill,
  Shield,
  Sparkles,
  Stethoscope,
  Sun,
  UserCheck,
  Users,
} from 'lucide-react';
import { useDentalStore } from '../../store/useDentalStore';
import { AccountMenu } from '../clinical/AccountMenu';
import { GlobalSearchBar } from '../clinical/GlobalSearchBar';
import type { AppTab, ThemeMode, UserRole } from '../../types/dental';

interface MobileShellProps {
  children: React.ReactNode;
}

const ROLE_TABS: Record<
  UserRole,
  Array<{ id: AppTab; label: string; icon: React.FC<{ className?: string }> }>
> = {
  doctor: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'schedule', label: 'Schedule', icon: CalendarDays },
    { id: 'chart', label: '3D Chart', icon: Box },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'clinic', label: 'Depts', icon: Stethoscope },
  ],
  nurse: [
    { id: 'schedule', label: 'Schedule', icon: CalendarDays },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'chart', label: '3D Chart', icon: Box },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'clinic', label: 'Depts', icon: Stethoscope },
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
    { id: 'admin', label: 'SuperAdmin', icon: Shield },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'schedule', label: 'Schedule', icon: CalendarDays },
    { id: 'patients', label: 'Patients', icon: Users },
    { id: 'pharmacy', label: 'Pharmacy', icon: Pill },
  ],
};

const ROLE_OPTIONS: Array<{ id: UserRole; label: string }> = [
  { id: 'doctor', label: 'Doctor' },
  { id: 'nurse', label: 'Nurse' },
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

  return (
    <div className="h-[100dvh] w-full aurora-bg dot-grid flex flex-col lg:flex-row overflow-hidden relative">
      {/* Desktop Left Sidebar Workstation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-52 shrink-0 glass-panel border-y-0 border-l-0 p-2.5 justify-between z-20">
        <div className="space-y-3.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl gemini-btn flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight gemini-text">
                Next-Gen Hospital OS
              </p>
              <p className="text-[11px] text-slate-400">3D Clinical Suite</p>
            </div>
          </div>

          {/* Role Middleware Switcher */}
          <div className="p-2.5 rounded-2xl glass-card space-y-1.5">
            <label className="block text-[9px] font-bold uppercase tracking-widest text-sky-300/80">
              Role Portal
            </label>
            <select
              value={currentRole}
              onChange={(e) => switchRole(e.target.value as UserRole)}
              className="w-full px-2.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs font-bold text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-400/40"
            >
              {ROLE_OPTIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.label} Mode
                </option>
              ))}
            </select>
          </div>

          {/* Desktop Navigation */}
          <nav className="space-y-1.5">
            {visibleTabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 ${
                    isActive
                      ? 'gemini-btn font-bold scale-[1.01]'
                      : 'text-slate-300 hover:bg-white/6 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </span>
                  {tab.id === 'schedule' && activeQueueCount > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                      }`}
                    >
                      {activeQueueCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Desktop Active Patient + Photo Studio Shortcut */}
        {activePatient && (
          <div className="space-y-2 pt-3 border-t border-white/10">
            {(currentRole === 'doctor' || currentRole === 'nurse') && (
              <button
                type="button"
                onClick={openQuickLog}
                className="w-full py-2.5 rounded-2xl gemini-btn text-xs font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-98 transition"
              >
                <ClipboardPlus className="w-4 h-4" />
                + Log Finding / Rx / Tx
              </button>
            )}
            <button
              type="button"
              onClick={openPhotoSheet}
              className="w-full py-2.5 rounded-2xl glass-card-glow text-sky-200 text-xs font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-98 transition"
            >
              <Camera className="w-4 h-4 text-sky-300" />
              Photo Studio ({activePatient.photos?.length ?? 0})
            </button>
            <div className="p-3 rounded-2xl glass-card flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-400/30 to-indigo-500/30 border border-white/15 flex items-center justify-center text-xs font-extrabold text-sky-200 shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-100 truncate">
                  {activePatient.rank} {activePatient.name}
                </p>
                <p className="text-[10px] font-mono text-sky-300/90 truncate">
                  {activePatient.serviceNo} • {activePatient.readinessClass}
                </p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Floating Liquid Glass Header */}
        <header className="relative z-40 shrink-0 glass-panel border-x-0 border-t-0 px-3 py-1.5 safe-pt">
          <div className="flex items-center justify-between gap-2">
            {/* Mobile Brand + Role Switcher */}
            <div className="flex items-center gap-1.5 min-w-0 shrink-0">
              <div className="w-7 h-7 rounded-xl gemini-btn flex items-center justify-center shrink-0 lg:hidden">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <select
                aria-label="Role Portal"
                value={currentRole}
                onChange={(e) => switchRole(e.target.value as UserRole)}
                className="px-2 py-1 rounded-lg bg-white/8 border border-white/15 text-[10px] font-bold text-sky-200 lg:hidden focus:outline-none max-w-[78px]"
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label}
                  </option>
                ))}
              </select>
              <span className="hidden xl:inline-flex items-center gap-2 text-xs font-semibold text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse-soft" />
                <span className="gemini-text font-bold">
                  {ROLE_OPTIONS.find((r) => r.id === currentRole)?.label} Workstation
                </span>
              </span>
            </div>

            {/* Universal Search: Patients, CID, Medicines, Reports */}
            <GlobalSearchBar />

            {/* Universal Quick Log + Theme Switcher + Clinical Photo + Active Patient */}
            <div className="flex items-center gap-1 min-w-0 justify-end">
              {(currentRole === 'doctor' || currentRole === 'nurse') && (
                <button
                  type="button"
                  onClick={openQuickLog}
                  title="Log Finding, Symptom, Tx, Rx, or Photo"
                  className="px-2 py-1.5 rounded-xl gemini-btn text-[10px] font-bold flex items-center gap-1 active:scale-95 transition shrink-0"
                >
                  <ClipboardPlus className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">+ Log</span>
                </button>
              )}

              <button
                type="button"
                onClick={cycleTheme}
                aria-label={`Theme: ${themeMode}`}
                title={`Theme: ${themeMode.toUpperCase()} (tap to switch System / Dark / Light)`}
                className="p-1.5 sm:px-2 sm:py-2 rounded-xl glass-card text-slate-200 flex items-center gap-1 text-[10px] font-bold uppercase active:scale-95 transition shrink-0"
              >
                <ThemeIcon className="w-3.5 h-3.5 text-sky-300" />
                <span className="hidden sm:inline">{themeMode}</span>
              </button>

              <button
                type="button"
                onClick={openPhotoSheet}
                aria-label="Clinical Photo Studio"
                title="Click Patient Photos (Front / Side / Inside)"
                className="p-1.5 sm:p-2 rounded-xl glass-card-glow text-sky-200 active:scale-95 transition shrink-0 relative"
              >
                <Camera className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                {(activePatient?.photos?.length ?? 0) > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full gemini-btn text-[8px] font-bold flex items-center justify-center">
                    {activePatient?.photos?.length}
                  </span>
                )}
              </button>

              {activePatient && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveTab(currentRole === 'patient' ? 'portal' : 'patients')
                  }
                  className="flex items-center gap-1.5 px-2 py-1 rounded-2xl glass-card active:scale-95 transition max-w-[116px] sm:max-w-xs"
                >
                  <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-gradient-to-br from-sky-400/35 to-violet-500/35 border border-white/15 flex items-center justify-center text-[9px] sm:text-[10px] font-extrabold text-sky-100 shrink-0">
                    {initials}
                  </div>
                  <div className="text-right min-w-0">
                    <p className="text-[10px] sm:text-[11px] font-semibold text-slate-100 truncate">
                      {activePatient.rank ? `${activePatient.rank} ` : ''}
                      {activePatient.name.split(' ')[0]}
                    </p>
                    <p className="text-[8px] sm:text-[9px] text-sky-300/90 font-mono truncate">
                      CID {(activePatient.cid ?? activePatient.serviceNo).slice(-4)}
                    </p>
                  </div>
                  <ChevronDown className="w-3 h-3 text-slate-400 shrink-0" />
                </button>
              )}

              <AccountMenu />
            </div>
          </div>

          {/* Medical Alert Banner */}
          {hasAlerts && activePatient && (
            <div className="mt-2 flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/12 border border-rose-400/30 text-[10px] text-rose-200 backdrop-blur-md">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
              <span className="truncate font-medium">
                {activePatient.allergies.length > 0 &&
                  `Allergy: ${activePatient.allergies.join(', ')}`}
                {activePatient.allergies.length > 0 &&
                  activePatient.systemicConditions.length > 0 &&
                  ' • '}
                {activePatient.systemicConditions.join(', ')}
              </span>
            </div>
          )}
        </header>

        {/* Main Content Area */}
        <main className="flex-1 min-h-0 overflow-hidden relative">{children}</main>

        {/* Mobile Floating Glass Dock Navigation (Touch-Friendly 48px+ Targets) */}
        <nav className="lg:hidden shrink-0 px-2 pb-2 pt-1 safe-pb z-20">
          <div
            className="glass-panel rounded-2xl p-1 grid gap-1"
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
                  className={`relative flex flex-col items-center justify-center min-h-[50px] py-1.5 rounded-xl transition-all duration-200 active:scale-95 ${
                    isActive
                      ? 'gemini-btn text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                    {tab.id === 'schedule' && activeQueueCount > 0 && (
                      <span className="absolute -top-1.5 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-amber-400 text-[9px] font-extrabold text-slate-950 flex items-center justify-center">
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
    </div>
  );
};
