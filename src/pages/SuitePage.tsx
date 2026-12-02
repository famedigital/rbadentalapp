import { MobileShell } from '../components/layout/MobileShell';
import { ChartView } from '../components/dental3d/ChartView';
import { ScheduleView } from '../components/schedule/ScheduleView';
import { PatientsView } from '../components/patients/PatientsView';
import { ClinicToolsView } from '../components/clinic/ClinicToolsView';
import { DashboardView } from '../components/dashboard/DashboardView';
import { PharmacyView } from '../components/pharmacy/PharmacyView';
import { LabView } from '../components/lab/LabView';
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
      {activeTab === 'dashboard' && (
        <div className="h-full min-h-0 os-enter">
          <DashboardView />
        </div>
      )}
      {/* Keep 3D chart mounted — avoid remount cost on tab switches */}
      <div className={activeTab === 'chart' ? 'h-full os-fade' : 'hidden'}>
        <ChartView />
      </div>
      {activeTab === 'schedule' && (
        <div className="h-full min-h-0 os-enter">
          <ScheduleView />
        </div>
      )}
      {activeTab === 'patients' && (
        <div className="h-full min-h-0 os-enter">
          <PatientsView />
        </div>
      )}
      {activeTab === 'clinic' && (
        <div className="h-full min-h-0 os-enter">
          <ClinicToolsView />
        </div>
      )}
      {activeTab === 'lab' && (
        <div className="h-full min-h-0 os-enter">
          <LabView />
        </div>
      )}
      {activeTab === 'pharmacy' && (
        <div className="h-full min-h-0 os-enter">
          <PharmacyView />
        </div>
      )}
      {activeTab === 'admin' && (
        <div className="h-full min-h-0 os-enter">
          <SuperAdminView />
        </div>
      )}
      {activeTab === 'portal' && (
        <div className="h-full min-h-0 os-enter">
          <PatientPortalView />
        </div>
      )}
      <PhotoCaptureSheet />
      <QuickClinicalLogSheet open={quickLogOpen} onClose={closeQuickLog} />
    </MobileShell>
  );
}
