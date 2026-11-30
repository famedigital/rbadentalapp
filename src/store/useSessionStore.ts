import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DeviceMode, SessionContext } from '../types/hospital';
import {
  DEMO_CARE_TEAMS,
  DEMO_DEPARTMENTS,
  DEMO_FACILITIES,
  DEMO_ORG,
  LOGIN_PRESETS,
} from '../data/demoHospital';

interface SessionState {
  session: SessionContext | null;
  /** UI-only preference — not PHI */
  theme: 'light' | 'dark';
  signInDemo: (presetId: string, deviceMode?: DeviceMode) => void;
  signOut: () => void;
  setDeviceMode: (mode: DeviceMode) => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      session: null,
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
      signOut: () => set({ session: null }),
      setDeviceMode: (deviceMode) =>
        set((s) => (s.session ? { session: { ...s.session, deviceMode } } : s)),
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'hm-session-ui-v1',
      /** UI prefs only — never clinical PHI. Session role context is non-clinical demo UX. */
      partialize: (s) => ({ theme: s.theme, session: s.session }),
    }
  )
);
