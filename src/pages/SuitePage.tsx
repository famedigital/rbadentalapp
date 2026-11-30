import { MobileShell } from '../components/layout/MobileShell';
import { ChartView } from '../components/dental3d/ChartView';
import { ScheduleView } from '../components/schedule/ScheduleView';
import { PatientsView } from '../components/patients/PatientsView';
import { ClinicToolsView } from '../components/clinic/ClinicToolsView';
import { DashboardView } from '../components/dashboard/DashboardView';
import { PharmacyView } from '../components/pharmacy/PharmacyView';
import { SuperAdminView } from '../components/admin/SuperAdminView';
import { PatientPortalView } from '../components/portal/PatientPortalView';
import { PhotoCaptureSheet } from '../components/photos/PhotoCaptureSheet';
import { QuickClinicalLogSheet } from '../components/clinical/QuickClinicalLogSheet';
import { useDentalStore } from '../store/useDentalStore';

export function SuitePage() {
  const activeTab = useDentalStore((s) => s.activeTab);
  const quickLogOpen = useDentalStore((s) => s.quickLogOpen);
  const closeQuickLog = useDentalStore((s) => s.closeQuickLog);

  return (
    <MobileShell>
      {activeTab === 'dashboard' && <DashboardView />}
      <div className={activeTab === 'chart' ? 'h-full' : 'hidden'}>
        <ChartView />
      </div>
      {activeTab === 'schedule' && <ScheduleView />}
      {activeTab === 'patients' && <PatientsView />}
      {activeTab === 'clinic' && <ClinicToolsView />}
      {activeTab === 'pharmacy' && <PharmacyView />}
      {activeTab === 'admin' && <SuperAdminView />}
      {activeTab === 'portal' && <PatientPortalView />}
      <PhotoCaptureSheet />
      <QuickClinicalLogSheet open={quickLogOpen} onClose={closeQuickLog} />
    </MobileShell>
  );
}
