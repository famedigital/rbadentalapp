import { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { LOGIN_PRESETS } from '../../data/demoHospital';
import { isDemoMode } from '../../lib/supabase';
import { useSessionStore } from '../../store/useSessionStore';
import type { DeviceMode } from '../../types/hospital';

export function LoginPage() {
  const { role, deptSlug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = (location.state as { from?: string } | null)?.from;

  const signInDemo = useSessionStore((s) => s.signInDemo);
  const signInWithSupabase = useSessionStore((s) => s.signInWithSupabase);
  const signInWithGoogle = useSessionStore((s) => s.signInWithGoogle);
  const authLoading = useSessionStore((s) => s.authLoading);
  const authError = useSessionStore((s) => s.authError);

  const [deviceMode, setDeviceMode] = useState<DeviceMode>('desk');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const presets = useMemo(() => {
    if (!role) return LOGIN_PRESETS;
    if (role === 'doctor') {
      return LOGIN_PRESETS.filter(
        (p) => p.role === 'doctor' && (!deptSlug || p.dept === deptSlug)
      );
    }
    if (role === 'nurse') {
      return LOGIN_PRESETS.filter(
        (p) => p.role === 'nurse' && (!deptSlug || p.dept === deptSlug)
      );
    }
    if (role === 'pharmacy') return LOGIN_PRESETS.filter((p) => p.role === 'pharmacy');
    if (role === 'patient') return LOGIN_PRESETS.filter((p) => p.role === 'patient');
    if (role === 'platform')
      return LOGIN_PRESETS.filter((p) => p.role === 'platform_superadmin');
    return LOGIN_PRESETS;
  }, [role, deptSlug]);

  const enter = (presetId: string) => {
    signInDemo(presetId, deviceMode);
    if (fromPath && fromPath !== '/login') {
      navigate(fromPath, { replace: true });
      return;
    }
    const preset = LOGIN_PRESETS.find((p) => p.id === presetId)!;
    if (preset.role === 'platform_superadmin') {
      navigate('/platform/superadmin/dashboard');
      return;
    }
    const dept = preset.dept ?? 'endo';
    const base = `/app/rba-medical/thimphu/${preset.role}`;
    navigate(preset.role === 'doctor' || preset.role === 'nurse' ? `${base}/${dept}/dashboard` : `${base}/dashboard`);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDemoMode) {
      const ctx = await signInWithSupabase(email.trim(), password, deviceMode);
      if (!ctx) return;
      if (fromPath && fromPath !== '/login') {
        navigate(fromPath, { replace: true });
        return;
      }
      if (ctx.role === 'platform_superadmin') {
        navigate('/platform/superadmin/dashboard');
        return;
      }
      const dept = ctx.departmentKey ?? 'endo';
      const base = `/app/${ctx.organization.slug}/${ctx.facility.slug}/${ctx.role}`;
      navigate(ctx.role === 'doctor' || ctx.role === 'nurse' ? `${base}/${dept}/dashboard` : `${base}/dashboard`);
      return;
    }
    enter(presets[0]?.id ?? 'doctor-endo');
  };

  return (
    <div className="min-h-screen aurora-bg dot-grid text-slate-100 grid lg:grid-cols-12">
      <section className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 border-r border-white/10 bg-slate-950/40">
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] gemini-text">
            ← RBA Dental AI • Thimphu
          </Link>
          <h2 className="text-3xl font-extrabold leading-tight text-white">
            Zero-friction clinical sign in for <span className="gemini-text">every role</span>.
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Built for Doctors, Paired Nurses, Pharmacists, Public &amp; RBA Patients, and Hospital SuperAdmins.
          </p>
        </div>

        <div className="glass-card-glow rounded-3xl p-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
            Keyboard &amp; Device Modes
          </p>
          <p className="text-xs text-slate-300 leading-relaxed">
            Pick <strong>Desk</strong> for full charting, <strong>Chair</strong> for chairside nurse/doctor workflow, or <strong>Door</strong> for room QR check-in.
          </p>
          <Link
            to="/suite"
            className="mt-2 inline-flex items-center justify-center w-full py-2.5 px-4 rounded-xl gemini-btn text-xs font-bold"
          >
            ✨ Open Full 3D Clinical Suite Directly
          </Link>
        </div>
      </section>

      <section className="lg:col-span-7 flex flex-col justify-center px-6 py-10 max-w-xl mx-auto w-full space-y-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <Link to="/" className="lg:hidden text-xs font-bold uppercase tracking-[0.16em] text-sky-300">
              ← Home
            </Link>
            <h1 className="text-3xl sm:text-4xl font-extrabold mt-1 text-white">
              Role &amp; Facility Sign In
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {isDemoMode
                ? 'Demo mode active — click any Role Portal below for instant 1-tap access.'
                : 'Sign in with your hospital email or Google Workspace account.'}
            </p>
          </div>
        </div>

        {/* Device Mode Selector */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          {(['desk', 'chair', 'door'] as DeviceMode[]).map((m) => (
            <button
              key={m}
              type="button"
              className={`rounded-xl border px-3 py-2.5 font-bold capitalize transition cursor-pointer ${
                deviceMode === m
                  ? 'border-sky-400 bg-sky-500/20 text-sky-200 shadow-sm'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
              onClick={() => setDeviceMode(m)}
            >
              {m} Mode
            </button>
          ))}
        </div>

        {/* 1-Click Role Portals */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
            Instant Role Portals
          </p>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                className="text-left glass-card rounded-2xl px-4 py-3 hover:border-sky-400/50 transition cursor-pointer group"
                onClick={() => enter(p.id)}
              >
                <p className="font-bold text-sm text-white group-hover:text-sky-300 transition">
                  {p.label}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">{p.name}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Standard Email / Google Auth */}
        <form
          className="glass-card rounded-2xl p-4 space-y-3"
          onSubmit={handleFormSubmit}
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
              {isDemoMode ? 'Staff Email / Demo Sign-In' : 'Supabase Hospital Auth'}
            </p>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300">
              {isDemoMode ? 'Demo Mode' : 'Supabase Live'}
            </span>
          </div>
          {authError && (
            <p className="text-xs rounded-xl bg-rose-500/15 border border-rose-400/35 text-rose-300 px-3 py-2 font-semibold">
              {authError}
            </p>
          )}
          <div className="grid sm:grid-cols-2 gap-2.5">
            <input
              className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              placeholder="Email"
              autoComplete="username"
              required={!isDemoMode}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              className="w-full rounded-xl bg-slate-900/80 border border-white/15 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
              placeholder="Password"
              type="password"
              autoComplete="current-password"
              required={!isDemoMode}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={authLoading}
              className="gemini-btn rounded-xl px-4 py-2.5 text-xs font-bold flex-1 cursor-pointer disabled:opacity-50"
            >
              {authLoading ? 'Signing in…' : 'Continue'}
            </button>
            <button
              type="button"
              disabled={authLoading}
              onClick={() => {
                if (!isDemoMode) {
                  void signInWithGoogle();
                } else {
                  enter(presets[0]?.id ?? 'doctor-endo');
                }
              }}
              className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-4 py-2.5 text-xs font-bold text-slate-200 cursor-pointer transition disabled:opacity-50"
            >
              Continue with Google
            </button>
          </div>
        </form>

        <div className="flex flex-wrap gap-3 text-xs font-semibold text-sky-300">
          <Link className="hover:underline" to="/suite">3D Suite</Link>
          <Link className="hover:underline" to="/login/doctor/endo">Doctor · Endo</Link>
          <Link className="hover:underline" to="/login/doctor/omfs">Doctor · OMFS</Link>
          <Link className="hover:underline" to="/login/nurse/endo">Nurse · Endo</Link>
          <Link className="hover:underline" to="/login/pharmacy">Pharmacy</Link>
          <Link className="hover:underline" to="/login/patient">Patient</Link>
          <Link className="hover:underline" to="/login/platform">Admin</Link>
        </div>
      </section>
    </div>
  );
}
