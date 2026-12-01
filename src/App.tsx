import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppShell } from './components/hm/AppShell';
import { RequireAuth } from './components/hm/RequireAuth';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { useDentalStore } from './store/useDentalStore';
import { useSessionStore } from './store/useSessionStore';
import { isDemoMode, supabase } from './lib/supabase';

const SuitePage = lazy(() =>
  import('./pages/SuitePage').then((m) => ({ default: m.SuitePage }))
);
import {
  DoctorBoardPage,
  DoctorChartPage,
  DoctorDashboard,
  DoctorPatientsPage,
  DoctorReferralsPage,
} from './pages/doctor/DoctorPages';
import {
  NurseDashboard,
  NurseHandoffPage,
  NurseIntakePage,
  NursePatientsPage,
} from './pages/nurse/NursePages';
import {
  PharmacyDashboard,
  PharmacyDispensePage,
  PharmacyProductsPage,
  PharmacyPurchasePage,
  PharmacyReportsPage,
  PharmacyStockPage,
} from './pages/pharmacy/PharmacyPages';
import {
  PatientDashboard,
  PatientHistoryPage,
  PatientLifestylePage,
} from './pages/patient/PatientPages';
import {
  AdminAuditPage,
  AdminDashboard,
  AdminDeptsPage,
  AdminFacilitiesPage,
  AdminOrgsPage,
  AdminTransfersPage,
  AdminUsersPage,
} from './pages/admin/AdminPages';
import { PmsParityPages } from './pages/shared/PmsParityPages';
import { ClinicalVelocityBar } from './components/clinical/ClinicalVelocityBar';
import { DeptStubPage } from './pages/shared/DeptStubPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, refetchOnWindowFocus: false },
  },
});

function RoleRoutes() {
  return (
    <Routes>
      <Route
        path="/app/:org/:facility/doctor/:dept"
        element={
          <RequireAuth roles={['doctor']}>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DoctorDashboard />} />
        <Route path="board" element={<DoctorBoardPage />} />
        <Route path="patients" element={<DoctorPatientsPage />} />
        <Route path="chart" element={<DoctorChartPage />} />
        <Route path="referrals" element={<DoctorReferralsPage />} />
        <Route path="pms/*" element={<PmsParityPages />} />
      </Route>

      <Route
        path="/app/:org/:facility/nurse/:dept"
        element={
          <RequireAuth roles={['nurse']}>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<NurseDashboard />} />
        <Route path="intake" element={<NurseIntakePage />} />
        <Route path="patients" element={<NursePatientsPage />} />
        <Route path="handoff" element={<NurseHandoffPage />} />
      </Route>

      <Route
        path="/app/:org/:facility/pharmacy"
        element={
          <RequireAuth roles={['pharmacy']}>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<PharmacyDashboard />} />
        <Route path="products" element={<PharmacyProductsPage />} />
        <Route path="purchase" element={<PharmacyPurchasePage />} />
        <Route path="stock" element={<PharmacyStockPage />} />
        <Route path="dispense" element={<PharmacyDispensePage />} />
        <Route path="reports" element={<PharmacyReportsPage />} />
      </Route>

      <Route
        path="/app/:org/:facility/patient"
        element={
          <RequireAuth roles={['patient']}>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<PatientDashboard />} />
        <Route path="history" element={<PatientHistoryPage />} />
        <Route path="lifestyle" element={<PatientLifestylePage />} />
      </Route>

      <Route
        path="/app/:org/:facility/org-admin"
        element={
          <RequireAuth roles={['org_admin']}>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="facilities" element={<AdminFacilitiesPage />} />
        <Route path="depts" element={<AdminDeptsPage />} />
        <Route path="transfers" element={<AdminTransfersPage />} />
      </Route>

      <Route
        path="/platform/superadmin"
        element={
          <RequireAuth roles={['platform_superadmin']}>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="orgs" element={<AdminOrgsPage />} />
        <Route path="facilities" element={<AdminFacilitiesPage />} />
        <Route path="modules" element={<AdminDeptsPage />} />
        <Route path="teams" element={<AdminUsersPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="audit" element={<AdminAuditPage />} />
        <Route path="transfers" element={<AdminTransfersPage />} />
        <Route path="dept/:key" element={<DeptStubPage />} />
      </Route>

      <Route
        path="/suite"
        element={
          <RequireAuth>
            <Suspense
              fallback={
                <div className="min-h-screen grid place-items-center bg-[#060913] text-white/70 text-sm">
                  Loading Dental Suite…
                </div>
              }
            >
              <SuitePage />
            </Suspense>
          </RequireAuth>
        }
      />
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/login/:role" element={<LoginPage />} />
      <Route path="/login/:role/:deptSlug" element={<LoginPage />} />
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
      }
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, sbSession) => {
      hydrateFromSupabaseUser(sbSession?.user ?? null);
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
        <ClinicalVelocityBar />
        <RoleRoutes />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
