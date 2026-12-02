import { create } from 'zustand';
/** Clinical data must NOT persist to localStorage — Supabase is SoT (legacy store kept in-memory only). */
import type {
  AboOgsScores,
  AppTab,
  Appointment,
  AppointmentStatus,
  CephMetrics,
  ClinicalPhoto,
  ClinicalMessage,
  ClinicalSnapshot,
  DentalDepartment,
  DentalViewMode,
  DepartmentConfig,
  DispenseAuditEntry,
  DoorQrLocation,
  FacialAnatomyRecord,
  HospitalTenant,
  LabOrder,
  LabReading,
  MarkerColor,
  NumberingSystem,
  OrthoCase,
  OrthoPhase,
  OrthoVisitLog,
  Patient,
  PatientFollowUp,
  PerioRecord,
  PharmacyItem,
  Prescription,
  RadiographRecord,
  ReadinessClass,
  SoapNote,
  SpecialtyRecord,
  StaffAccount,
  StaffMember,
  StockLedgerEntry,
  ThemeMode,
  ToothLogEntry,
  ToothMarker3D,
  ToothPhoto,
  ToothStatus,
  UserRole,
} from '../types/dental';
import {
  getTodayISO,
  SEED_APPOINTMENTS,
  SEED_DISPENSE_AUDIT,
  SEED_PATIENTS,
  SEED_PHARMACY,
  SEED_QR_DOORS,
  SEED_STAFF,
  SEED_STOCK_LEDGER,
} from '../data/seedData';
import { TEETH_METADATA } from '../data/teethMetadata';

interface DentalState {
  // Role Middleware & Navigation
  themeMode: ThemeMode;
  currentRole: UserRole;
  activeSpecialist: string;
  activeTab: AppTab;
  activePatientId: string;
  selectedToothFdi: number | null;
  viewMode: DentalViewMode;
  numberingSystem: NumberingSystem;
  selectedDate: string;
  isMarkingMode: boolean;
  activeMarkerColor: MarkerColor;
  activeMarkerLabel: string;
  activeClinicTool: 'departments' | 'ortho' | 'overview' | 'soap' | 'perio' | 'rx' | 'xray';
  selectedDepartment: DentalDepartment;
  dashboardMode: 'fast' | 'today' | 'specialty' | 'outcomes';
  photoSheetOpen: boolean;
  quickLogOpen: boolean;

  // Clinical & Hospital Data
  patients: Patient[];
  appointments: Appointment[];
  staff: StaffMember[];
  pharmacy: PharmacyItem[];
  dispenseAudit: DispenseAuditEntry[];
  stockLedger: StockLedgerEntry[];
  qrDoors: DoorQrLocation[];
  hospitals: HospitalTenant[];
  activeHospitalId: string;
  departments: DepartmentConfig[];
  staffAccounts: StaffAccount[];
  labOrders: LabOrder[];
  followUps: PatientFollowUp[];
  messages: ClinicalMessage[];

  // Actions — Role Middleware & UI
  setThemeMode: (mode: ThemeMode) => void;
  setActiveSpecialist: (officerName: string) => void;
  switchRole: (role: UserRole) => void;
  setActiveTab: (tab: AppTab) => void;
  setDashboardMode: (mode: 'fast' | 'today' | 'specialty' | 'outcomes') => void;
  setActivePatient: (patientId: string) => void;
  selectTooth: (fdi: number | null) => void;
  setViewMode: (mode: DentalViewMode) => void;
  toggleNumberingSystem: () => void;
  setSelectedDate: (date: string) => void;
  openPatientIn3D: (patientId: string, toothFdi?: number) => void;
  setClinicTool: (
    tool: 'departments' | 'ortho' | 'overview' | 'soap' | 'perio' | 'rx' | 'xray',
    dept?: DentalDepartment
  ) => void;
  openPatientInDepartment: (patientId: string, dept: DentalDepartment) => void;
  openPatientInOrtho: (patientId: string) => void;
  openPhotoSheet: () => void;
  closePhotoSheet: () => void;
  openQuickLog: () => void;
  closeQuickLog: () => void;
  addClinicalPhoto: (
    patientId: string,
    photo: Omit<ClinicalPhoto, 'id' | 'patientId' | 'timestamp'>
  ) => void;
  deleteClinicalPhoto: (patientId: string, photoId: string) => void;
  toggleMarkingMode: () => void;
  setMarkerStyle: (color: MarkerColor, label: string) => void;

  // Actions — Tooth & Clinical Logs (Zero Latency)
  updateToothStatus: (patientId: string, fdi: number, status: ToothStatus) => void;
  addToothLog: (
    patientId: string,
    fdi: number,
    entry: Omit<ToothLogEntry, 'id' | 'timestamp' | 'toothFdi'>
  ) => void;
  updateToothLog: (
    patientId: string,
    fdi: number,
    logId: string,
    patch: Partial<
      Pick<
        ToothLogEntry,
        | 'kind'
        | 'title'
        | 'details'
        | 'code'
        | 'surfaces'
        | 'vitality'
        | 'anesthesia'
        | 'isolation'
        | 'material'
        | 'postOp'
        | 'clinician'
        | 'statusAfter'
      >
    >
  ) => void;
  deleteToothLog: (patientId: string, fdi: number, logId: string) => void;
  addToothPhoto: (
    patientId: string,
    fdi: number,
    photo: Omit<ToothPhoto, 'id' | 'timestamp' | 'toothFdi'>
  ) => void;
  deleteToothPhoto: (patientId: string, fdi: number, photoId: string) => void;
  add3DMarker: (patientId: string, marker: Omit<ToothMarker3D, 'id' | 'timestamp'>) => void;
  remove3DMarker: (patientId: string, markerId: string) => void;
  clear3DMarkers: (patientId: string) => void;
  saveClinicalSnapshot: (
    patientId: string,
    snap: Omit<ClinicalSnapshot, 'id' | 'patientId' | 'timestamp'>
  ) => void;

  // Actions — Patient & World-Renowned Clinical Records
  addPatient: (
    data: Omit<
      Patient,
      | 'id'
      | 'teeth'
      | 'soapNotes'
      | 'perioRecords'
      | 'prescriptions'
      | 'radiographs'
      | 'markers3D'
      | 'snapshots'
      | 'lastVisit'
    >
  ) => string;
  updateReadinessClass: (patientId: string, readinessClass: ReadinessClass) => void;
  updatePatient: (
    patientId: string,
    patch: Partial<
      Pick<
        Patient,
        | 'name'
        | 'rank'
        | 'cid'
        | 'serviceNo'
        | 'phone'
        | 'unit'
        | 'age'
        | 'gender'
        | 'bloodGroup'
        | 'category'
        | 'allergies'
        | 'systemicConditions'
      >
    >
  ) => void;
  addSoapNote: (patientId: string, note: Omit<SoapNote, 'id' | 'patientId' | 'date'>) => void;
  updateSoapNote: (
    patientId: string,
    noteId: string,
    patch: Partial<Pick<SoapNote, 'subjective' | 'objective' | 'assessment' | 'plan' | 'clinician'>>
  ) => void;
  deleteSoapNote: (patientId: string, noteId: string) => void;
  addPerioRecord: (patientId: string, record: Omit<PerioRecord, 'id' | 'patientId' | 'date'>) => void;
  addPrescription: (patientId: string, rx: Omit<Prescription, 'id' | 'patientId' | 'date'>) => void;
  updatePrescription: (
    patientId: string,
    rxId: string,
    patch: Partial<
      Pick<
        Prescription,
        | 'medication'
        | 'dosage'
        | 'frequency'
        | 'duration'
        | 'instructions'
        | 'prescriber'
        | 'purpose'
        | 'timesPerDay'
        | 'doseSlots'
        | 'slotTimes'
        | 'takenKeys'
        | 'adherencePct'
        | 'supplyDays'
        | 'refillsLeft'
        | 'status'
        | 'stoppedReason'
      >
    >
  ) => void;
  deletePrescription: (patientId: string, rxId: string) => void;
  addRadiograph: (patientId: string, rad: Omit<RadiographRecord, 'id' | 'patientId' | 'date'>) => void;
  addSpecialtyRecord: (
    patientId: string,
    rec: Omit<SpecialtyRecord, 'id' | 'patientId' | 'date'>
  ) => void;

  // Actions — Booking Schedule
  addAppointment: (apt: Omit<Appointment, 'id'>) => void;
  updateAppointment: (appointmentId: string, patch: Partial<Omit<Appointment, 'id'>>) => void;
  updateAppointmentStatus: (appointmentId: string, status: AppointmentStatus) => void;
  deleteAppointment: (appointmentId: string) => void;
  logNurseCall: (appointmentId: string, note: string) => void;

  // Actions — Pharmacy, QR Check-In & SuperAdmin
  dispensePrescription: (patientId: string, rxId: string, pharmacistName: string) => void;
  adjustPharmacyStock: (itemId: string, delta: number) => void;
  addPharmacyItem: (item: Omit<PharmacyItem, 'id'>) => void;
  checkInViaQr: (patientId: string, qrCode: string) => string;
  toggleStaffDuty: (staffId: string) => void;

  // Actions — Multi-Tenant Hospital, Departments & Staff Credentials
  setActiveHospital: (hospitalId: string) => void;
  addHospitalTenant: (tenant: Omit<HospitalTenant, 'id'>) => void;
  addBranchToTenant: (hospitalId: string, branchName: string) => void;
  addDepartmentConfig: (dept: Omit<DepartmentConfig, 'id'>) => void;
  createStaffAccount: (account: Omit<StaffAccount, 'id'>) => void;

  // Actions — Zero-Paper Digital Lab Workflow & Async 1:80 Follow-Ups
  orderLabTests: (order: {
    patientId: string;
    orderedBy: string;
    department: string;
    tests: string[];
    sampleType: LabOrder['sampleType'];
    priority: LabOrder['priority'];
  }) => string;
  collectLabSample: (orderId: string) => void;
  submitLabResults: (orderId: string, readings: LabReading[], labNotes: string) => void;
  verifyLabAndSendToPharmacy: (
    orderId: string,
    doctorNotes: string,
    rx?: Omit<Prescription, 'id' | 'patientId' | 'date'>
  ) => void;
  submitPatientFollowUp: (entry: Omit<PatientFollowUp, 'id' | 'date'>) => void;
  markFollowUpReviewed: (followUpId: string, reviewer: string) => void;
  sendClinicalMessage: (msg: Omit<ClinicalMessage, 'id' | 'timestamp' | 'read'>) => void;
  markMessageRead: (messageId: string) => void;

  // Actions — Orthodontic Treatment & Record Keeping
  initOrthoCase: (patientId: string) => void;
  updateOrthoCase: (patientId: string, patch: Partial<OrthoCase>) => void;
  setOrthoPhase: (patientId: string, phase: OrthoPhase) => void;
  addOrthoVisit: (patientId: string, visit: Omit<OrthoVisitLog, 'id' | 'date'>) => void;
  updateCephMetrics: (patientId: string, ceph: CephMetrics) => void;
  updateAboOgs: (patientId: string, ogs: AboOgsScores) => void;
  updateFacialAnatomy: (patientId: string, facial: FacialAnatomyRecord) => void;

  // Utility
  resetDemoData: () => void;
}

function nowFormatted(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export const useDentalStore = create<DentalState>()((set) => ({
      themeMode: 'light',
      currentRole: 'doctor',
      activeSpecialist: 'Maj. Dr. Karma Dorji',
      activeTab: 'dashboard',
      activePatientId: SEED_PATIENTS[0].id,
      selectedToothFdi: null,
      viewMode: 'full',
      numberingSystem: 'FDI',
      selectedDate: getTodayISO(),
      isMarkingMode: false,
      activeMarkerColor: '#ef4444',
      activeMarkerLabel: 'Lesion / Area',
      activeClinicTool: 'departments',
      selectedDepartment: 'Endodontics',
      dashboardMode: 'fast',
      photoSheetOpen: false,
      quickLogOpen: false,

      patients: SEED_PATIENTS,
      appointments: SEED_APPOINTMENTS,
      staff: SEED_STAFF,
      pharmacy: SEED_PHARMACY,
      dispenseAudit: SEED_DISPENSE_AUDIT,
      stockLedger: SEED_STOCK_LEDGER,
      qrDoors: SEED_QR_DOORS,
      hospitals: [
        {
          id: 'hosp-rba-hq',
          name: 'RBA Military Hospital',
          code: 'RBA-HQ',
          city: 'Thimphu',
          branches: ['Lungtenphu Dental & OPD Wing', 'Wangdue Field Clinic', 'Phuentsholing Wing'],
        },
        {
          id: 'hosp-jdwnrh',
          name: 'National Referral Dental & Medical',
          code: 'NRH-01',
          city: 'Thimphu',
          branches: ['Main OPD & Lab Block', 'Specialist Dental Wing'],
        },
      ],
      activeHospitalId: 'hosp-rba-hq',
      departments: [
        { id: 'dept-endo', name: 'Endodontics', motherDept: 'Dental & Maxillofacial Wing', category: 'Clinical', active: true },
        { id: 'dept-omfs', name: 'Oral Surgery (OMFS)', motherDept: 'Dental & Maxillofacial Wing', category: 'Clinical', active: true },
        { id: 'dept-pros', name: 'Prosthodontics', motherDept: 'Dental & Maxillofacial Wing', category: 'Clinical', active: true },
        { id: 'dept-ortho', name: 'Orthodontics (ABO/IOTN)', motherDept: 'Dental & Maxillofacial Wing', category: 'Clinical', active: true },
        { id: 'dept-lab', name: 'Central Diagnostics & Lab', motherDept: 'Diagnostic Services', category: 'Lab', active: true },
        { id: 'dept-rx', name: 'Dispensary & FEFO Pharmacy', motherDept: 'Pharmacy Services', category: 'Pharmacy', active: true },
      ],
      staffAccounts: [
        {
          id: 'acc-doc-1',
          name: 'Maj. Dr. Karma Dorji',
          role: 'doctor',
          loginEmail: 'karma.dorji@rba.bt',
          loginPin: '4412',
          motherDept: 'Dental & Maxillofacial Wing',
          specializedDept: 'Endodontics',
          hospitalId: 'hosp-rba-hq',
          branchName: 'Lungtenphu Dental & OPD Wing',
          onDuty: true,
        },
        {
          id: 'acc-nurse-1',
          name: 'Sgt. Dechen Yangzom',
          role: 'nurse',
          loginEmail: 'dechen.nurse@rba.bt',
          loginPin: '2201',
          motherDept: 'Dental & Maxillofacial Wing',
          specializedDept: 'Chairside Triage',
          hospitalId: 'hosp-rba-hq',
          branchName: 'Lungtenphu Dental & OPD Wing',
          onDuty: true,
        },
        {
          id: 'acc-lab-1',
          name: 'Cpl. Sonam Wangmo',
          role: 'lab',
          loginEmail: 'sonam.lab@rba.bt',
          loginPin: '3308',
          motherDept: 'Diagnostic Services',
          specializedDept: 'Central Diagnostics & Lab',
          hospitalId: 'hosp-rba-hq',
          branchName: 'Lungtenphu Dental & OPD Wing',
          onDuty: true,
        },
        {
          id: 'acc-rx-1',
          name: 'Hav. Sangay Dorji',
          role: 'pharmacy',
          loginEmail: 'sangay.rx@rba.bt',
          loginPin: '5509',
          motherDept: 'Pharmacy Services',
          specializedDept: 'Dispensary & FEFO Pharmacy',
          hospitalId: 'hosp-rba-hq',
          branchName: 'Lungtenphu Dental & OPD Wing',
          onDuty: true,
        },
      ],
      labOrders: [
        {
          id: 'lab-101',
          patientId: SEED_PATIENTS[0].id,
          orderedBy: 'Maj. Dr. Karma Dorji',
          department: 'Endodontics',
          tests: ['Complete Blood Count (CBC)', 'Fasting Blood Glucose'],
          sampleId: 'SMP-2601',
          sampleType: 'Whole Blood (EDTA)',
          priority: 'Urgent',
          status: 'results-entered',
          orderedAt: `${getTodayISO()} 08:40`,
          collectedAt: `${getTodayISO()} 08:52`,
          reportedAt: `${getTodayISO()} 09:20`,
          readings: [
            { parameter: 'Hemoglobin (Hb)', value: '14.2', unit: 'g/dL', normalRange: '13.5–17.5', flag: 'Normal' },
            { parameter: 'WBC Count', value: '11.8', unit: '×10⁹/L', normalRange: '4.5–11.0', flag: 'High' },
            { parameter: 'Fasting Glucose', value: '5.4', unit: 'mmol/L', normalRange: '3.9–5.6', flag: 'Normal' },
          ],
          labNotes: 'Mild leukocytosis consistent with acute apical abscess #36.',
        },
        {
          id: 'lab-102',
          patientId: SEED_PATIENTS[1]?.id ?? SEED_PATIENTS[0].id,
          orderedBy: 'Maj. Dr. Tashi',
          department: 'Oral Surgery (OMFS)',
          tests: ['Coagulation Profile (PT/INR)', 'Renal Function (RFT)'],
          sampleId: 'SMP-2602',
          sampleType: 'Serum',
          priority: 'Routine',
          status: 'ordered',
          orderedAt: `${getTodayISO()} 09:35`,
          readings: [],
        },
        {
          id: 'lab-095',
          patientId: SEED_PATIENTS[0].id,
          orderedBy: 'Maj. Dr. Karma Dorji',
          department: 'Prosthodontics',
          tests: ['Complete Blood Count (CBC)', 'Liver Function (LFT)'],
          sampleId: 'SMP-2410',
          sampleType: 'Whole Blood (EDTA)',
          priority: 'Routine',
          status: 'doctor-verified',
          orderedAt: '2026-10-18 09:20',
          collectedAt: '2026-10-18 09:32',
          reportedAt: '2026-10-18 11:05',
          verifiedAt: '2026-10-18 11:20',
          readings: [
            { parameter: 'Hemoglobin (Hb)', value: '14.5', unit: 'g/dL', normalRange: '13.5–17.5', flag: 'Normal' },
            { parameter: 'WBC Count', value: '6.9', unit: '×10⁹/L', normalRange: '4.5–11.0', flag: 'Normal' },
            { parameter: 'ALT (SGPT)', value: '24', unit: 'U/L', normalRange: '7–56', flag: 'Normal' },
          ],
          labNotes: 'All baseline pre-crown blood parameters within normal limits.',
          doctorNotes: 'Cleared for #16 Zirconia crown preparation.',
          sentToPharmacy: false,
        },
      ],
      followUps: [
        {
          id: 'fu-1',
          patientId: SEED_PATIENTS[0].id,
          date: `${getTodayISO()} 09:05`,
          painScore: 3,
          feeling: 'Better',
          note: 'Swelling reduced after first 2 doses of Amoxicillin; mild tenderness on biting only.',
        },
      ],
      messages: [
        {
          id: 'msg-1',
          fromName: 'Cpl. Sonam Wangmo (Lab)',
          fromRole: 'lab',
          toRole: 'doctor',
          patientId: SEED_PATIENTS[0].id,
          subject: 'SMP-2601 Urgent CBC Ready',
          body: 'WBC 11.8 (High) on Maj. Jigme Singye Wangchuk. Report pushed for Doctor verification.',
          timestamp: `${getTodayISO()} 09:20`,
          read: false,
        },
        {
          id: 'msg-2',
          fromName: 'Hav. Sangay Dorji (Pharmacy)',
          fromRole: 'pharmacy',
          toRole: 'doctor',
          patientId: SEED_PATIENTS[0].id,
          subject: 'Penicillin Allergy Check',
          body: 'Confirmed Azithromycin 500mg alternative stocked & ready for Maj. Jigme if needed.',
          timestamp: `${getTodayISO()} 09:25`,
          read: false,
        },
        {
          id: 'msg-3',
          fromName: 'Maj. Dr. Karma Dorji',
          fromRole: 'doctor',
          toRole: 'patient',
          patientId: SEED_PATIENTS[0].id,
          subject: 'Lab & Rx Update',
          body: 'Your blood test is under review. Continue warm saline rinses and post your evening pain score.',
          timestamp: `${getTodayISO()} 09:30`,
          read: false,
        },
      ],

      setThemeMode: (mode) => set({ themeMode: mode }),
      setActiveSpecialist: (officerName) =>
        set(() => {
          const isEndo = officerName.includes('Pema');
          const isOmfs = officerName.includes('Tashi');
          return {
            activeSpecialist: officerName,
            activeClinicTool: officerName.includes('Karma') ? 'departments' : 'departments',
            selectedDepartment: isEndo
              ? 'Endodontics'
              : isOmfs
              ? 'Oral Surgery (OMFS)'
              : 'Prosthodontics',
          };
        }),
      switchRole: (role) =>
        set({
          currentRole: role,
          activeTab:
            role === 'patient'
              ? 'portal'
              : role === 'pharmacy'
              ? 'pharmacy'
              : role === 'lab'
              ? 'lab'
              : role === 'superadmin'
              ? 'admin'
              : 'dashboard',
        }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setDashboardMode: (mode) => set({ dashboardMode: mode, activeTab: 'dashboard' }),
      setActivePatient: (patientId) => set({ activePatientId: patientId, selectedToothFdi: null }),
      selectTooth: (fdi) => set({ selectedToothFdi: fdi }),
      setViewMode: (mode) => set({ viewMode: mode }),
      toggleNumberingSystem: () =>
        set((s) => ({ numberingSystem: s.numberingSystem === 'FDI' ? 'Universal' : 'FDI' })),
      setSelectedDate: (date) => set({ selectedDate: date }),
      openPatientIn3D: (patientId, toothFdi) =>
        set({
          activePatientId: patientId,
          activeTab: 'chart',
          selectedToothFdi: toothFdi ?? null,
        }),
      setClinicTool: (tool, dept) =>
        set((s) => ({
          activeClinicTool: tool,
          selectedDepartment: dept ?? s.selectedDepartment,
        })),
      openPatientInDepartment: (patientId, dept) =>
        set({
          activePatientId: patientId,
          activeTab: 'clinic',
          activeClinicTool: 'departments',
          selectedDepartment: dept,
        }),
      openPatientInOrtho: (patientId) =>
        set({
          activePatientId: patientId,
          activeTab: 'clinic',
          activeClinicTool: 'ortho',
        }),
      openPhotoSheet: () => set({ photoSheetOpen: true }),
      closePhotoSheet: () => set({ photoSheetOpen: false }),
      openQuickLog: () => set({ quickLogOpen: true }),
      closeQuickLog: () => set({ quickLogOpen: false }),
      addClinicalPhoto: (patientId, photo) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  lastVisit: getTodayISO(),
                  photos: [
                    { ...photo, id: makeId('ph'), patientId, timestamp: nowFormatted() },
                    ...(p.photos ?? []),
                  ],
                }
              : p
          ),
        })),
      deleteClinicalPhoto: (patientId, photoId) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? { ...p, photos: (p.photos ?? []).filter((ph) => ph.id !== photoId) }
              : p
          ),
        })),
      toggleMarkingMode: () => set((s) => ({ isMarkingMode: !s.isMarkingMode })),
      setMarkerStyle: (color, label) =>
        set({ activeMarkerColor: color, activeMarkerLabel: label }),

      updateToothStatus: (patientId, fdi, status) =>
        set((s) => ({
          patients: s.patients.map((p) => {
            if (p.id !== patientId) return p;
            const prev = p.teeth[fdi] ?? { fdi, status: 'healthy', logs: [] };
            return {
              ...p,
              lastVisit: getTodayISO(),
              teeth: {
                ...p.teeth,
                [fdi]: { ...prev, status },
              },
            };
          }),
        })),

      addToothLog: (patientId, fdi, entry) =>
        set((s) => ({
          patients: s.patients.map((p) => {
            if (p.id !== patientId) return p;
            const prev = p.teeth[fdi] ?? { fdi, status: 'healthy', logs: [] };
            const newLog: ToothLogEntry = {
              ...entry,
              id: makeId('log'),
              toothFdi: fdi,
              timestamp: nowFormatted(),
            };
            return {
              ...p,
              lastVisit: getTodayISO(),
              teeth: {
                ...p.teeth,
                [fdi]: {
                  ...prev,
                  status: entry.statusAfter ?? prev.status,
                  surfaces: entry.surfaces ?? prev.surfaces,
                  logs: [newLog, ...prev.logs],
                },
              },
            };
          }),
        })),

      updateToothLog: (patientId, fdi, logId, patch) =>
        set((s) => ({
          patients: s.patients.map((p) => {
            if (p.id !== patientId) return p;
            const prev = p.teeth[fdi];
            if (!prev) return p;
            return {
              ...p,
              teeth: {
                ...p.teeth,
                [fdi]: {
                  ...prev,
                  status: patch.statusAfter ?? prev.status,
                  surfaces: patch.surfaces ?? prev.surfaces,
                  logs: prev.logs.map((l) => (l.id === logId ? { ...l, ...patch } : l)),
                },
              },
            };
          }),
        })),

      deleteToothLog: (patientId, fdi, logId) =>
        set((s) => ({
          patients: s.patients.map((p) => {
            if (p.id !== patientId) return p;
            const prev = p.teeth[fdi];
            if (!prev) return p;
            return {
              ...p,
              teeth: {
                ...p.teeth,
                [fdi]: {
                  ...prev,
                  logs: prev.logs.filter((l) => l.id !== logId),
                },
              },
            };
          }),
        })),

      addToothPhoto: (patientId, fdi, photo) =>
        set((s) => ({
          patients: s.patients.map((p) => {
            if (p.id !== patientId) return p;
            const prev = p.teeth[fdi] ?? { fdi, status: 'healthy', logs: [] };
            const newPhoto: ToothPhoto = {
              ...photo,
              id: makeId('tph'),
              toothFdi: fdi,
              timestamp: nowFormatted(),
            };
            return {
              ...p,
              lastVisit: getTodayISO(),
              teeth: {
                ...p.teeth,
                [fdi]: {
                  ...prev,
                  photos: [newPhoto, ...(prev.photos ?? [])],
                },
              },
            };
          }),
        })),

      deleteToothPhoto: (patientId, fdi, photoId) =>
        set((s) => ({
          patients: s.patients.map((p) => {
            if (p.id !== patientId) return p;
            const prev = p.teeth[fdi];
            if (!prev) return p;
            return {
              ...p,
              teeth: {
                ...p.teeth,
                [fdi]: {
                  ...prev,
                  photos: (prev.photos ?? []).filter((ph) => ph.id !== photoId),
                },
              },
            };
          }),
        })),

      add3DMarker: (patientId, marker) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  markers3D: [
                    ...(p.markers3D ?? []),
                    { ...marker, id: makeId('mk'), timestamp: nowFormatted() },
                  ],
                }
              : p
          ),
        })),

      remove3DMarker: (patientId, markerId) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? { ...p, markers3D: (p.markers3D ?? []).filter((m) => m.id !== markerId) }
              : p
          ),
        })),

      clear3DMarkers: (patientId) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId ? { ...p, markers3D: [] } : p
          ),
        })),

      saveClinicalSnapshot: (patientId, snap) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  lastVisit: getTodayISO(),
                  snapshots: [
                    {
                      ...snap,
                      id: makeId('snap'),
                      patientId,
                      timestamp: nowFormatted(),
                    },
                    ...(p.snapshots ?? []),
                  ],
                }
              : p
          ),
        })),

      addPatient: (data) => {
        const id = makeId('pat');
        const teeth: Patient['teeth'] = {};
        for (const meta of TEETH_METADATA) {
          teeth[meta.fdi] = { fdi: meta.fdi, status: 'healthy', logs: [] };
        }
        const newPatient: Patient = {
          ...data,
          id,
          lastVisit: getTodayISO(),
          teeth,
          soapNotes: [],
          perioRecords: [],
          prescriptions: [],
          radiographs: [],
          markers3D: [],
          snapshots: [],
        };
        set((s) => ({
          patients: [newPatient, ...s.patients],
          activePatientId: id,
        }));
        return id;
      },

      updateReadinessClass: (patientId, readinessClass) =>
        set((s) => ({
          patients: s.patients.map((p) => (p.id === patientId ? { ...p, readinessClass } : p)),
        })),

      updatePatient: (patientId, patch) =>
        set((s) => ({
          patients: s.patients.map((p) => (p.id === patientId ? { ...p, ...patch } : p)),
        })),

      addSoapNote: (patientId, note) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  lastVisit: getTodayISO(),
                  soapNotes: [
                    { ...note, id: makeId('soap'), patientId, date: nowFormatted() },
                    ...p.soapNotes,
                  ],
                }
              : p
          ),
        })),

      updateSoapNote: (patientId, noteId, patch) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  soapNotes: p.soapNotes.map((n) => (n.id === noteId ? { ...n, ...patch } : n)),
                }
              : p
          ),
        })),

      deleteSoapNote: (patientId, noteId) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  soapNotes: p.soapNotes.filter((n) => n.id !== noteId),
                }
              : p
          ),
        })),

      addPerioRecord: (patientId, record) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  perioRecords: [
                    { ...record, id: makeId('perio'), patientId, date: getTodayISO() },
                    ...p.perioRecords,
                  ],
                }
              : p
          ),
        })),

      addPrescription: (patientId, rx) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  prescriptions: [
                    { ...rx, id: makeId('rx'), patientId, date: getTodayISO() },
                    ...p.prescriptions,
                  ],
                }
              : p
          ),
        })),

      updatePrescription: (patientId, rxId, patch) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  prescriptions: p.prescriptions.map((r) =>
                    r.id === rxId ? { ...r, ...patch } : r
                  ),
                }
              : p
          ),
        })),

      deletePrescription: (patientId, rxId) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  prescriptions: p.prescriptions.filter((r) => r.id !== rxId),
                }
              : p
          ),
        })),

      addRadiograph: (patientId, rad) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  radiographs: [
                    { ...rad, id: makeId('rad'), patientId, date: getTodayISO() },
                    ...p.radiographs,
                  ],
                }
              : p
          ),
        })),

      addSpecialtyRecord: (patientId, rec) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId
              ? {
                  ...p,
                  lastVisit: getTodayISO(),
                  specialtyRecords: [
                    { ...rec, id: makeId('spec'), patientId, date: nowFormatted() },
                    ...(p.specialtyRecords ?? []),
                  ],
                }
              : p
          ),
        })),

      addAppointment: (apt) =>
        set((s) => ({
          appointments: [{ ...apt, id: makeId('apt') }, ...s.appointments],
        })),

      updateAppointment: (appointmentId, patch) =>
        set((s) => ({
          appointments: s.appointments.map((a) =>
            a.id === appointmentId ? { ...a, ...patch } : a
          ),
        })),

      updateAppointmentStatus: (appointmentId, status) =>
        set((s) => ({
          appointments: s.appointments.map((a) =>
            a.id === appointmentId ? { ...a, status } : a
          ),
        })),

      deleteAppointment: (appointmentId) =>
        set((s) => ({
          appointments: s.appointments.filter((a) => a.id !== appointmentId),
        })),

      logNurseCall: (appointmentId, note) =>
        set((s) => ({
          appointments: s.appointments.map((a) =>
            a.id === appointmentId ? { ...a, callLog: note } : a
          ),
        })),

      dispensePrescription: (patientId, rxId, pharmacistName) =>
        set((s) => {
          const pat = s.patients.find((p) => p.id === patientId);
          const rx = pat?.prescriptions.find((r) => r.id === rxId);
          const matchedStock = rx
            ? s.pharmacy.find((ph) =>
                rx.medication.toLowerCase().includes(ph.name.split(' ')[0].toLowerCase())
              )
            : undefined;
          const dateCompact = getTodayISO().replace(/-/g, '');
          const seq = String((s.dispenseAudit?.length ?? 0) + 1).padStart(3, '0');
          const dispatchNo = `DSP-${dateCompact}-${seq}`;
          const mealInstruction: DispenseAuditEntry['mealInstruction'] =
            rx?.instructions.toLowerCase().includes('before')
              ? 'Before Meal'
              : rx?.frequency.toLowerCase().includes('after') ||
                rx?.instructions.toLowerCase().includes('after')
              ? 'After Meal'
              : 'With Food';
          const newAudit: DispenseAuditEntry | null =
            pat && rx
              ? {
                  id: makeId('aud'),
                  dispatchNo,
                  regNo: pat.serviceNo === 'PUBLIC' ? `CID-${pat.cid.slice(-5)}` : pat.serviceNo,
                  patientId: pat.id,
                  patientName: `${pat.rank ? `${pat.rank} ` : ''}${pat.name}`,
                  cid: pat.cid,
                  medication: rx.medication,
                  dosageTiming: `${rx.frequency} (${rx.dosage})`,
                  mealInstruction,
                  batchNo: matchedStock?.batchNo ?? 'RBA-EXT',
                  expiry: matchedStock?.expiry ?? '2027-12',
                  prescribedQty: `${rx.dosage} • ${rx.frequency} • ${rx.duration}`,
                  dispensedQty: `${rx.duration} Course`,
                  prescriber: rx.prescriber,
                  pharmacist: pharmacistName,
                  counseled: true,
                  timestamp: nowFormatted(),
                }
              : null;

          const newLedger: StockLedgerEntry | null =
            matchedStock && newAudit
              ? {
                  id: makeId('sl'),
                  itemId: matchedStock.id,
                  medicineName: matchedStock.name,
                  type: 'OUT',
                  qty: 10,
                  batchNo: matchedStock.batchNo,
                  expiry: matchedStock.expiry,
                  dispatchNo,
                  actor: pharmacistName,
                  timestamp: nowFormatted(),
                }
              : null;

          return {
            dispenseAudit: newAudit ? [newAudit, ...(s.dispenseAudit ?? [])] : s.dispenseAudit,
            stockLedger: newLedger ? [newLedger, ...(s.stockLedger ?? [])] : s.stockLedger,
            pharmacy: matchedStock
              ? s.pharmacy.map((ph) =>
                  ph.id === matchedStock.id ? { ...ph, stock: Math.max(0, ph.stock - 10) } : ph
                )
              : s.pharmacy,
            patients: s.patients.map((p) =>
              p.id === patientId
                ? {
                    ...p,
                    prescriptions: p.prescriptions.map((r) =>
                      r.id === rxId
                        ? {
                            ...r,
                            dispensed: true,
                            dispensedAt: nowFormatted(),
                            dispensedBy: pharmacistName,
                          }
                        : r
                    ),
                  }
                : p
            ),
          };
        }),

      adjustPharmacyStock: (itemId, delta) =>
        set((s) => {
          const item = s.pharmacy.find((i) => i.id === itemId);
          const ledgerEntry: StockLedgerEntry | null = item
            ? {
                id: makeId('sl'),
                itemId: item.id,
                medicineName: item.name,
                type: delta >= 0 ? 'IN' : 'OUT',
                qty: Math.abs(delta),
                batchNo: item.batchNo,
                expiry: item.expiry,
                actor: 'Hav. Sangay Dorji',
                timestamp: nowFormatted(),
              }
            : null;
          return {
            stockLedger: ledgerEntry ? [ledgerEntry, ...(s.stockLedger ?? [])] : s.stockLedger,
            pharmacy: s.pharmacy.map((i) =>
              i.id === itemId ? { ...i, stock: Math.max(0, i.stock + delta) } : i
            ),
          };
        }),

      addPharmacyItem: (item) =>
        set((s) => {
          const id = makeId('phm');
          const ledgerEntry: StockLedgerEntry = {
            id: makeId('sl'),
            itemId: id,
            medicineName: item.name,
            type: 'IN',
            qty: item.stock,
            batchNo: item.batchNo,
            expiry: item.expiry,
            actor: 'Central Medical Store',
            timestamp: nowFormatted(),
          };
          return {
            pharmacy: [{ ...item, id }, ...s.pharmacy],
            stockLedger: [ledgerEntry, ...(s.stockLedger ?? [])],
          };
        }),

      checkInViaQr: (patientId, qrCode) => {
        const today = getTodayISO();
        let checkedInApt = false;
        set((s) => ({
          qrDoors: s.qrDoors.map((d) =>
            d.code === qrCode ? { ...d, scansToday: d.scansToday + 1 } : d
          ),
          appointments: s.appointments.map((a) => {
            if (a.patientId === patientId && a.date === today && a.status === 'scheduled') {
              checkedInApt = true;
              return { ...a, status: 'checked-in', checkedInVia: 'QR' };
            }
            return a;
          }),
        }));
        return checkedInApt
          ? 'Checked in via Door QR! Doctor & Nurse notified.'
          : 'Arrived at Hospital! Registered at Door QR.';
      },

      toggleStaffDuty: (staffId) =>
        set((s) => ({
          staff: s.staff.map((st) =>
            st.id === staffId ? { ...st, onDuty: !st.onDuty } : st
          ),
        })),

      initOrthoCase: (patientId) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId && !p.ortho
              ? {
                  ...p,
                  ortho: {
                    active: true,
                    appliance: 'MBT 0.022" Metal Brackets',
                    startDate: getTodayISO(),
                    estimatedMonths: 18,
                    currentPhase: 'Leveling & Aligning',
                    angleClass: 'Class I',
                    skeletalClass: 'Skeletal I',
                    iotnDhc: 3,
                    iotnAc: 5,
                    overjetMm: 2.5,
                    overbiteMm: 2.0,
                    midline: 'Coincident',
                    ceph: {
                      sna: 82.0,
                      snb: 80.0,
                      anb: 2.0,
                      fma: 25.0,
                      impa: 90.0,
                      u1Pp: 110.0,
                      eLineUpper: -4.0,
                      eLineLower: -2.0,
                    },
                    aboOgs: {
                      alignment: 0,
                      marginalRidges: 0,
                      buccolingualInclination: 0,
                      occlusalContacts: 0,
                      occlusalRelations: 0,
                      overjet: 0,
                      interproximalContacts: 0,
                      rootAngulation: 0,
                    },
                    visits: [],
                  },
                }
              : p
          ),
        })),

      updateOrthoCase: (patientId, patch) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId && p.ortho ? { ...p, ortho: { ...p.ortho, ...patch } } : p
          ),
        })),

      setOrthoPhase: (patientId, phase) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId && p.ortho
              ? { ...p, ortho: { ...p.ortho, currentPhase: phase } }
              : p
          ),
        })),

      addOrthoVisit: (patientId, visit) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId && p.ortho
              ? {
                  ...p,
                  lastVisit: getTodayISO(),
                  ortho: {
                    ...p.ortho,
                    currentPhase: visit.phase,
                    visits: [
                      { ...visit, id: makeId('ov'), date: getTodayISO() },
                      ...p.ortho.visits,
                    ],
                  },
                }
              : p
          ),
        })),

      updateCephMetrics: (patientId, ceph) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId && p.ortho ? { ...p, ortho: { ...p.ortho, ceph } } : p
          ),
        })),

      updateAboOgs: (patientId, aboOgs) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId && p.ortho ? { ...p, ortho: { ...p.ortho, aboOgs } } : p
          ),
        })),

      updateFacialAnatomy: (patientId, facial) =>
        set((s) => ({
          patients: s.patients.map((p) =>
            p.id === patientId && p.ortho ? { ...p, ortho: { ...p.ortho, facial } } : p
          ),
        })),

      setActiveHospital: (hospitalId) => set({ activeHospitalId: hospitalId }),

      addHospitalTenant: (tenant) =>
        set((s) => ({
          hospitals: [{ ...tenant, id: makeId('hosp') }, ...s.hospitals],
        })),

      addBranchToTenant: (hospitalId, branchName) =>
        set((s) => ({
          hospitals: s.hospitals.map((h) =>
            h.id === hospitalId && !h.branches.includes(branchName)
              ? { ...h, branches: [...h.branches, branchName] }
              : h
          ),
        })),

      addDepartmentConfig: (dept) =>
        set((s) => ({
          departments: [{ ...dept, id: makeId('dept') }, ...s.departments],
        })),

      createStaffAccount: (account) =>
        set((s) => ({
          staffAccounts: [{ ...account, id: makeId('acc') }, ...s.staffAccounts],
          staff:
            account.role === 'doctor' || account.role === 'nurse' || account.role === 'pharmacy'
              ? [
                  {
                    id: makeId('stf'),
                    name: account.name,
                    role: account.role,
                    specialty: account.specializedDept,
                    onDuty: account.onDuty,
                    patientsTreated: 0,
                    proceduresLogged: 0,
                    callsScheduled: 0,
                    rating: 5.0,
                  },
                  ...s.staff,
                ]
              : s.staff,
        })),

      orderLabTests: ({ patientId, orderedBy, department, tests, sampleType, priority }) => {
        const sampleId = `SMP-${String(Math.floor(1000 + Math.random() * 9000))}`;
        const newOrder: LabOrder = {
          id: makeId('lab'),
          patientId,
          orderedBy,
          department,
          tests,
          sampleId,
          sampleType,
          priority,
          status: 'ordered',
          orderedAt: nowFormatted(),
          readings: [],
        };
        set((s) => ({ labOrders: [newOrder, ...s.labOrders] }));
        return sampleId;
      },

      collectLabSample: (orderId) =>
        set((s) => ({
          labOrders: s.labOrders.map((o) =>
            o.id === orderId ? { ...o, status: 'sample-collected', collectedAt: nowFormatted() } : o
          ),
        })),

      submitLabResults: (orderId, readings, labNotes) =>
        set((s) => ({
          labOrders: s.labOrders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: 'results-entered',
                  reportedAt: nowFormatted(),
                  readings,
                  labNotes,
                }
              : o
          ),
        })),

      verifyLabAndSendToPharmacy: (orderId, doctorNotes, rx) =>
        set((s) => {
          const order = s.labOrders.find((o) => o.id === orderId);
          return {
            labOrders: s.labOrders.map((o) =>
              o.id === orderId
                ? {
                    ...o,
                    status: 'doctor-verified',
                    verifiedAt: nowFormatted(),
                    doctorNotes,
                    sentToPharmacy: Boolean(rx),
                  }
                : o
            ),
            patients:
              order && rx
                ? s.patients.map((p) =>
                    p.id === order.patientId
                      ? {
                          ...p,
                          prescriptions: [
                            { ...rx, id: makeId('rx'), patientId: p.id, date: getTodayISO() },
                            ...p.prescriptions,
                          ],
                        }
                      : p
                  )
                : s.patients,
          };
        }),

      submitPatientFollowUp: (entry) =>
        set((s) => ({
          followUps: [
            { ...entry, id: makeId('fu'), date: nowFormatted() },
            ...s.followUps,
          ],
        })),

      markFollowUpReviewed: (followUpId, reviewer) =>
        set((s) => ({
          followUps: s.followUps.map((f) =>
            f.id === followUpId ? { ...f, reviewedBy: reviewer } : f
          ),
        })),

      sendClinicalMessage: (msg) =>
        set((s) => ({
          messages: [
            { ...msg, id: makeId('msg'), timestamp: nowFormatted(), read: false },
            ...s.messages,
          ],
        })),

      markMessageRead: (messageId) =>
        set((s) => ({
          messages: s.messages.map((m) => (m.id === messageId ? { ...m, read: true } : m)),
        })),

      resetDemoData: () =>
        set({
          patients: SEED_PATIENTS,
          appointments: SEED_APPOINTMENTS,
          staff: SEED_STAFF,
          pharmacy: SEED_PHARMACY,
          dispenseAudit: SEED_DISPENSE_AUDIT,
          stockLedger: SEED_STOCK_LEDGER,
          qrDoors: SEED_QR_DOORS,
          activePatientId: SEED_PATIENTS[0].id,
          selectedToothFdi: null,
          selectedDate: getTodayISO(),
        }),
}));
