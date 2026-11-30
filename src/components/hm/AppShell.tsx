import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useSessionStore } from '../../store/useSessionStore';
import { useDentalStore } from '../../store/useDentalStore';
import { AccountMenu } from '../clinical/AccountMenu';
import { GlobalSearchBar } from '../clinical/GlobalSearchBar';
import type { AppRole } from '../../types/hospital';

const NAV: Record<AppRole, Array<{ to: string; label: string }>> = {
  doctor: [
    { to: 'dashboard', label: 'Dashboard' },
    { to: 'board', label: 'Board' },
    { to: 'patients', label: 'Patients' },
    { to: 'chart', label: '3D Chart' },
    { to: 'referrals', label: 'Refer / Transfer' },
    { to: 'pms', label: 'PMS' },
  ],
  nurse: [
    { to: 'dashboard', label: 'Board' },
    { to: 'intake', label: 'Intake' },
    { to: 'patients', label: 'Patients' },
    { to: 'handoff', label: 'Handoff' },
  ],
  pharmacy: [
    { to: 'dashboard', label: 'Dashboard' },
    { to: 'products', label: 'Products' },
    { to: 'purchase', label: 'Purchase' },
    { to: 'stock', label: 'Stock' },
    { to: 'dispense', label: 'Dispense' },
    { to: 'reports', label: 'Reports' },
  ],
  patient: [
    { to: 'dashboard', label: 'Home' },
    { to: 'history', label: 'My history' },
    { to: 'lifestyle', label: 'Lifestyle' },
  ],
  org_admin: [
    { to: 'dashboard', label: 'Admin' },
    { to: 'facilities', label: 'Facilities' },
    { to: 'depts', label: 'Departments' },
    { to: 'transfers', label: 'Transfers' },
  ],
  platform_superadmin: [
    { to: 'dashboard', label: 'KPIs' },
    { to: 'orgs', label: 'Orgs' },
    { to: 'facilities', label: 'Facilities' },
    { to: 'modules', label: 'Modules' },
    { to: 'teams', label: 'Users / teams' },
    { to: 'transfers', label: 'Transfers' },
    { to: 'audit', label: 'Audit' },
  ],
};

export function AppShell() {
  const session = useSessionStore((s) => s.session);
  const signOut = useSessionStore((s) => s.signOut);
  const themeMode = useDentalStore((s) => s.themeMode);
  const setThemeMode = useDentalStore((s) => s.setThemeMode);
  const navigate = useNavigate();

  if (!session) return null;

  const nextTheme = themeMode === 'dark' ? 'light' : themeMode === 'light' ? 'system' : 'dark';

  const items = NAV[session.role] ?? [];
  const deptClass =
    session.departmentKey === 'omfs'
      ? 'hm-dept-omfs'
      : session.departmentKey === 'prostho'
        ? 'hm-dept-prostho'
        : session.departmentKey === 'ortho'
          ? 'hm-dept-ortho'
          : 'hm-dept-endo';

  return (
    <div className={`hm-shell hm-shell-app ${deptClass} min-h-full aurora-bg dot-grid text-slate-100`}>
      <aside className="lg:w-56 shrink-0 border-b lg:border-b-0 lg:border-r border-white/10 glass-panel p-3 flex flex-col gap-3">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-300/80">
            Next-Gen Hospital OS
          </p>
          <p className="text-lg font-extrabold tracking-tight gemini-text mt-0.5">
            {session.organization.name}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {session.facility.name}
            {session.departmentKey ? ` · ${session.departmentKey.toUpperCase()}` : ''}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-3 text-xs space-y-0.5">
          <p className="font-bold text-white">{session.displayName}</p>
          <p className="text-slate-400 capitalize">{session.role.replace('_', ' ')}</p>
          {session.careTeam && (
            <p className="mt-1.5 text-sky-300 font-semibold">
              {session.role === 'doctor'
                ? `Assisting: ${session.careTeam.pairedNurseName}`
                : `Lead: ${session.careTeam.leadDoctorName}`}
            </p>
          )}
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                  isActive
                    ? 'gemini-btn text-white'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto flex flex-col gap-2 pt-2">
          <button
            type="button"
            className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-2 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 cursor-pointer transition"
            onClick={() => setThemeMode(nextTheme)}
          >
            {themeMode === 'light' ? (
              <Sun className="w-3.5 h-3.5 text-amber-400" />
            ) : themeMode === 'dark' ? (
              <Moon className="w-3.5 h-3.5 text-sky-300" />
            ) : (
              <Monitor className="w-3.5 h-3.5 text-emerald-300" />
            )}
            <span className="capitalize">Theme: {themeMode}</span>
          </button>
          <button
            type="button"
            className="gemini-btn rounded-xl px-3 py-2 text-xs font-bold text-center cursor-pointer"
            onClick={() => navigate('/suite')}
          >
            ✨ Open 3D Suite
          </button>
          <button
            type="button"
            className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-2 text-xs font-semibold text-slate-300 cursor-pointer transition"
            onClick={() => {
              signOut();
              navigate('/login');
            }}
          >
            Sign out
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-2 lg:p-3 overflow-auto space-y-2.5">
        <div className="relative z-40 glass-panel rounded-2xl px-3 py-2 flex items-center justify-between gap-3">
          <GlobalSearchBar
            onSelectPatient={() => {
              const base =
                session.role === 'doctor' || session.role === 'nurse'
                  ? `/app/${session.organization.slug}/${session.facility.slug}/${session.role}/${session.departmentKey ?? 'endo'}/patients`
                  : '/suite';
              navigate(base);
            }}
            onSelectMedicine={() => {
              if (session.role === 'pharmacy') {
                navigate(`/app/${session.organization.slug}/${session.facility.slug}/pharmacy/dispense`);
              } else {
                navigate('/suite');
              }
            }}
          />
          <div className="flex items-center gap-2 shrink-0">
            <span className="hidden sm:inline text-[11px] text-slate-400">
              Search Patients • Medicines • Reports
            </span>
            <AccountMenu />
          </div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
