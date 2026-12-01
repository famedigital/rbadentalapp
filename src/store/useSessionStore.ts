import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@supabase/supabase-js';
import type { AppRole, DeviceMode, SessionContext } from '../types/hospital';
import { isDemoMode, supabase } from '../lib/supabase';
import {
  DEMO_CARE_TEAMS,
  DEMO_DEPARTMENTS,
  DEMO_FACILITIES,
  DEMO_ORG,
  LOGIN_PRESETS,
} from '../data/demoHospital';

interface SessionState {
  session: SessionContext | null;
  authLoading: boolean;
  authError: string | null;
  /** UI-only preference — not PHI */
  theme: 'light' | 'dark';
  signInDemo: (presetId: string, deviceMode?: DeviceMode) => void;
  signInWithSupabase: (
    email: string,
    password: string,
    deviceMode?: DeviceMode
  ) => Promise<SessionContext | null>;
  signInWithGoogle: () => Promise<void>;
  hydrateFromSupabaseUser: (user: User | null, deviceMode?: DeviceMode) => void;
  signOut: () => void;
  setDeviceMode: (mode: DeviceMode) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  clearAuthError: () => void;
}

function buildContextFromSupabaseUser(
  user: User,
  deviceMode: DeviceMode = 'desk'
): SessionContext {
  const meta = (user.user_metadata ?? {}) as Record<string, string | undefined>;
  const role = (meta.role as AppRole | undefined) ?? 'doctor';
  const departmentKey =
    meta.department_key ?? (role === 'doctor' || role === 'nurse' ? 'endo' : null);
  const facility = DEMO_FACILITIES[0];
  const careTeam =
    DEMO_CARE_TEAMS.find((c) => {
      const dept = DEMO_DEPARTMENTS.find((d) => d.id === c.departmentId);
      return dept?.key === departmentKey;
    }) ?? null;

  return {
    userId: user.id,
    displayName: meta.full_name ?? meta.name ?? user.email ?? 'Hospital Staff',
    role,
    organization: DEMO_ORG,
    facility,
    departmentKey,
    careTeam,
    deviceMode,
  };
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      session: null,
      authLoading: false,
      authError: null,
      theme: 'light',
      signInDemo: (presetId, deviceMode = 'desk') => {
        const preset = LOGIN_PRESETS.find((p) => p.id === presetId);
        if (!preset) return;
        const facility = DEMO_FACILITIES[0];
        const careTeam =
          DEMO_CARE_TEAMS.find((c) => {
            const dept = DEMO_DEPARTMENTS.find((d) => d.id === c.departmentId);
            return dept?.key === preset.dept;
          }) ?? null;
        set({
          authError: null,
          session: {
            userId: preset.userId,
            displayName: preset.name,
            role: preset.role,
            organization: DEMO_ORG,
            facility,
            departmentKey: preset.dept,
            careTeam,
            deviceMode,
          },
        });
      },
      signInWithSupabase: async (email, password, deviceMode = 'desk') => {
        if (!supabase || isDemoMode) {
          set({ authError: 'Supabase is in Demo Mode. Configure VITE_SUPABASE_PUBLISHABLE_KEY to enable live Auth.' });
          return null;
        }
        set({ authLoading: true, authError: null });
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error || !data.user) {
          set({ authLoading: false, authError: error?.message ?? 'Invalid login credentials' });
          return null;
        }
        const ctx = buildContextFromSupabaseUser(data.user, deviceMode);
        set({ authLoading: false, authError: null, session: ctx });
        return ctx;
      },
      signInWithGoogle: async () => {
        if (!supabase || isDemoMode) {
          set({ authError: 'Configure Supabase env to enable Google OAuth sign-in.' });
          return;
        }
        set({ authLoading: true, authError: null });
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: `${window.location.origin}/login` },
        });
        if (error) {
          set({ authLoading: false, authError: error.message });
        }
      },
      hydrateFromSupabaseUser: (user, deviceMode = 'desk') => {
        if (!user) {
          if (!isDemoMode) set({ session: null });
          return;
        }
        set({ session: buildContextFromSupabaseUser(user, deviceMode), authLoading: false, authError: null });
      },
      signOut: () => {
        if (supabase && !isDemoMode) {
          void supabase.auth.signOut();
        }
        set({ session: null, authError: null });
      },
      setDeviceMode: (deviceMode) =>
        set((s) => (s.session ? { session: { ...s.session, deviceMode } } : s)),
      setTheme: (theme) => set({ theme }),
      clearAuthError: () => set({ authError: null }),
    }),
    {
      name: 'hm-session-ui-v1',
      /** UI prefs only — never clinical PHI. Session role context is non-clinical demo UX. */
      partialize: (s) => ({ theme: s.theme, session: s.session }),
    }
  )
);
