import { useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { HuddleCast } from '../../components/auth/HuddleCast';
import { LOGIN_PRESETS } from '../../data/demoHospital';
import { isDemoMode } from '../../lib/supabase';
import { applySuiteRoleFromSession, suitePathAfterLogin } from '../../lib/suiteEntry';
import { useSessionStore } from '../../store/useSessionStore';
import type { AppRole, DeviceMode } from '../../types/hospital';

type FocusField = 'none' | 'email' | 'password';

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
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [focusField, setFocusField] = useState<FocusField>('none');
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.4 });
  const stageRef = useRef<HTMLDivElement>(null);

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

  const goToSuite = (sessionRole: AppRole) => {
    applySuiteRoleFromSession(sessionRole);
    navigate(suitePathAfterLogin(fromPath), { replace: true });
  };

  const enter = (presetId: string) => {
    signInDemo(presetId, deviceMode);
    const preset = LOGIN_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    goToSuite(preset.role);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDemoMode) {
      const ctx = await signInWithSupabase(email.trim(), password, deviceMode);
      if (!ctx) return;
      goToSuite(ctx.role);
      return;
    }
    enter(presets[0]?.id ?? 'doctor-endo');
  };

  const lookingAway = focusField === 'password' || showPassword;
  const watchX = lookingAway ? -18 : (pointer.x - 0.5) * 28 + Math.min(email.length, 18) * 0.4;
  const watchY = lookingAway ? 10 : (pointer.y - 0.4) * 22;

  const onStageMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPointer({
      x: (e.clientX - rect.left) / Math.max(rect.width, 1),
      y: (e.clientY - rect.top) / Math.max(rect.height, 1),
    });
  };

  return (
    <div className="min-h-screen bg-[#0f1118] text-[var(--os-ink)] flex flex-col items-center justify-center px-4 py-8">
      <p className="mb-4 text-[11px] font-bold uppercase tracking-[0.22em] text-white/65">
        Hospital Management · Sign-in
      </p>
      <p className="mb-5 text-3xl font-extrabold tracking-tight text-white">Huddle</p>

      <div className="w-full max-w-[440px] rounded-[32px] overflow-hidden bg-white shadow-[0_30px_80px_-28px_rgba(0,0,0,0.55)]">
        <div
          ref={stageRef}
          onMouseMove={onStageMove}
          className="huddle-stage relative h-[210px] sm:h-[236px]"
        >
          <HuddleCast lookingAway={lookingAway} pupilX={watchX} pupilY={watchY} />
        </div>

        {/* Form panel */}
        <div className="px-7 sm:px-9 pt-6 pb-8">
          <div className="flex justify-center mb-3">
            <Sparkles className="w-5 h-5 text-[var(--os-ink)]" strokeWidth={2.25} />
          </div>
          <h1 className="text-center text-[28px] sm:text-[30px] font-extrabold tracking-tight text-[var(--os-ink)]">
            Welcome back
          </h1>
          <p className="text-center text-sm text-[var(--os-ink-soft)] mt-1 mb-6">
            Please enter your details.
          </p>

          {authError && (
            <p className="mb-4 text-xs rounded-xl bg-[var(--os-coral-soft)] border border-[var(--os-coral)]/25 text-[var(--os-coral)] px-3 py-2 font-semibold">
              {authError}
            </p>
          )}

          <form className="space-y-5" onSubmit={handleFormSubmit}>
            <label className="block">
              <span className="text-[12px] font-bold text-[var(--os-ink-soft)]">Email</span>
              <input
                className="mt-1 w-full border-0 border-b border-[var(--os-line-2)] rounded-none bg-transparent px-0 py-2.5 text-sm text-[var(--os-ink)] placeholder:text-[var(--os-ink-soft)]/70 focus:outline-none focus:border-[var(--os-ink)]"
                placeholder="you@example.com"
                autoComplete="username"
                type="email"
                required={!isDemoMode}
                value={email}
                onFocus={() => setFocusField('email')}
                onBlur={() => setFocusField('none')}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label className="block">
              <span className="text-[12px] font-bold text-[var(--os-ink-soft)]">Password</span>
              <div className="relative mt-1">
                <input
                  className="w-full border-0 border-b border-[var(--os-line-2)] rounded-none bg-transparent px-0 py-2.5 pr-10 text-sm text-[var(--os-ink)] placeholder:text-[var(--os-ink-soft)]/70 focus:outline-none focus:border-[var(--os-ink)]"
                  placeholder="••••••••"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required={!isDemoMode}
                  value={password}
                  onFocus={() => setFocusField('password')}
                  onBlur={() => setFocusField('none')}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[var(--os-ink-soft)] hover:text-[var(--os-ink)] cursor-pointer"
                  onClick={() => setShowPassword((v) => !v)}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>

            <div className="flex items-center justify-between gap-3 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer select-none text-[var(--os-ink-2)]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="rounded border-[var(--os-line-2)]"
                />
                Remember for 30 days
              </label>
              <span className="text-[var(--os-ink-soft)] font-semibold">Forgot password?</span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[11px]">
              {(['desk', 'chair', 'door'] as DeviceMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className={`rounded-full border px-2 py-2 font-bold capitalize transition cursor-pointer ${
                    deviceMode === m
                      ? 'border-[var(--os-ink)] bg-[var(--os-ink)] text-[var(--os-btn-ink)]'
                      : 'border-[var(--os-line-2)] text-[var(--os-ink-soft)] hover:bg-[var(--os-card-2)]'
                  }`}
                  onClick={() => setDeviceMode(m)}
                >
                  {m}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-full bg-[var(--os-btn-solid)] text-[var(--os-btn-ink)] py-3 text-sm font-bold cursor-pointer disabled:opacity-50 hover:brightness-110 transition"
            >
              {authLoading ? 'Signing in…' : 'Log in'}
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
              className="w-full rounded-full border border-[var(--os-line-2)] bg-white py-3 text-sm font-bold text-[var(--os-ink)] cursor-pointer hover:bg-[var(--os-card-2)] transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.6h5.1c-.2 1.2-.9 2.3-1.9 3l3.1 2.4c1.8-1.7 2.9-4.1 2.9-7 0-.7-.1-1.3-.2-1.9H12z"
                />
                <path
                  fill="#34A853"
                  d="M6.6 14.3l-.8.6-2.5 1.9C5 19.4 8.2 21.2 12 21.2c2.4 0 4.5-.8 6.1-2.2l-3.1-2.4c-.9.6-2 1-3 1-2.3 0-4.3-1.5-5-3.6z"
                />
                <path
                  fill="#4A90E2"
                  d="M3.3 7.2C2.5 8.7 2 10.3 2 12s.5 3.3 1.3 4.8l3.3-2.5C6.2 13.4 6 12.7 6 12s.2-1.4.6-2.3L3.3 7.2z"
                />
                <path
                  fill="#FBBC05"
                  d="M12 5.4c1.3 0 2.5.5 3.4 1.3l2.6-2.6C16.5 2.6 14.4 1.8 12 1.8 8.2 1.8 5 3.6 3.3 7.2l3.3 2.5C7.7 6.9 9.7 5.4 12 5.4z"
                />
              </svg>
              Log in with Google
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-[var(--os-ink-soft)]">
            {isDemoMode ? 'Demo mode — quiet role presets below.' : "Don't have an account? Contact admin."}
          </p>
        </div>
      </div>

      {/* Demoted demo presets */}
      <div className="w-full max-w-[440px] mt-5 flex flex-wrap justify-center gap-2">
        {presets.slice(0, 6).map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => enter(p.id)}
            className="os-chip hover:border-[var(--os-ink)] cursor-pointer bg-white/90"
            title={p.name}
          >
            {p.label}
          </button>
        ))}
      </div>

      <Link
        to="/"
        className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-white/55 hover:text-white/85"
      >
        ← Back home
      </Link>
    </div>
  );
}
