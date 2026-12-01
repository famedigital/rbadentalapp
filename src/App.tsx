import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RequireAuth } from './components/hm/RequireAuth';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { useDentalStore } from './store/useDentalStore';
import { useSessionStore } from './store/useSessionStore';
import { isDemoMode, supabase } from './lib/supabase';
import { applySuiteRoleFromSession } from './lib/suiteEntry';

const SuitePage = lazy(() =>
  import('./pages/SuitePage').then((m) => ({ default: m.SuitePage }))
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: false },
  },
});

function RoleRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/login/:role" element={<LoginPage />} />
      <Route path="/login/:role/:deptSlug" element={<LoginPage />} />
      <Route
        path="/suite"
        element={
          <RequireAuth>
            <Suspense
              fallback={
                <div className="min-h-screen grid place-items-center bg-[#060913] text-white/70 text-sm">
                  Loading Clinical Suite…
                </div>
              }
            >
              <SuitePage />
            </Suspense>
          </RequireAuth>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  const themeMode = useDentalStore((s) => s.themeMode);
  const hydrateFromSupabaseUser = useSessionStore((s) => s.hydrateFromSupabaseUser);

  useEffect(() => {
    if (!supabase || isDemoMode) return;
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        hydrateFromSupabaseUser(data.session.user);
        const role = useSessionStore.getState().session?.role;
        if (role) applySuiteRoleFromSession(role);
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, sbSession) => {
      hydrateFromSupabaseUser(sbSession?.user ?? null);
      const role = useSessionStore.getState().session?.role;
      if (role) applySuiteRoleFromSession(role);
    });
    return () => subscription.unsubscribe();
  }, [hydrateFromSupabaseUser]);

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const resolved =
        themeMode === 'system' ? (mq.matches ? 'dark' : 'light') : themeMode;
      root.classList.remove('light', 'dark');
      root.classList.add(resolved);
      root.setAttribute('data-theme', resolved);
    };

    applyTheme();
    mq.addEventListener('change', applyTheme);
    return () => mq.removeEventListener('change', applyTheme);
  }, [themeMode]);

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <RoleRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
