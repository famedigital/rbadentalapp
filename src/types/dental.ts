export type ToothStatus =
  | 'healthy'
  | 'caries'
  | 'filling'
  | 'crown'
  | 'rct'
  | 'implant'
  | 'fracture'
  | 'impacted'
  | 'missing';

export type ToothCategory = 'incisor' | 'canine' | 'premolar' | 'molar';
export type ArchType = 'upper' | 'lower';
export type NumberingSystem = 'FDI' | 'Universal';
export type DentalViewMode = 'full' | 'upper' | 'lower' | 'occlusal' | 'xray';
export type AppTab =
  | 'dashboard'
  | 'schedule'
  | 'chart'
  | 'patients'
  | 'clinic'
  | 'lab'
  | 'pharmacy'
  | 'admin'
  | 'portal';

export type UserRole = 'doctor' | 'nurse' | 'lab' | 'patient' | 'pharmacy' | 'superadmin';
export type ThemeMode = 'system' | 'light' | 'dark';

export type ReadinessClass = 'Class 1' | 'Class 2' | 'Class 3' | 'Class 4';
export type PatientCategory = 'Public' | 'RBA Personnel' | 'RBA Family';

export type LogKind = 'symptom' | 'diagnosis' | 'treatment' | 'note';

export interface ToothLogEntry {
  id: string;
  toothFdi: number;
  kind: LogKind;
  title: string;
  details: string;
  severity?: number; // 0-10 pain/VAS scale
  code?: string; // ICD-10 or ADA code
  surfaces?: ('M' | 'O' | 'D' | 'B' | 'L')[];
  vitality?: string;
  percussion?: string;
  anesthesia?: string;
  isolation?: string;
  material?: string;
  postOp?: string;
  clinician: string;
  timestamp: string;
  statusAfter?: ToothStatus;
}

export interface ToothPhoto {
  id: string;
  toothFdi: number;
  phase: 'Before' | 'After';
  imageDataUrl: string;
  caption: string;
  clinician: string;
  timestamp: string;
}

export interface ToothRecord {
  fdi: number;
  status: ToothStatus;
  surfaces?: ('M' | 'O' | 'D' | 'B' | 'L')[];
  mobility?: 0 | 1 | 2 | 3;
  notes?: string;
  logs: ToothLogEntry[];
  photos?: ToothPhoto[];
}

export interface SoapNote {
  id: string;
  patientId: string;
  date: string;
  clinician: string;
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
}

export interface PerioRecord {
  id: string;
  patientId: string;
  date: string;
  toothFdi: number;
  depths: [number, number, number, number, number, number]; // MB, B, DB, ML, L, DL in mm
  bleeding: boolean;
  recessionMm: number;
}

export type DoseSlot = 'morning' | 'midday' | 'evening' | 'night';

export interface Prescription {
  id: string;
  patientId: string;
  date: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  prescriber: string;
  dispensed?: boolean;
  dispensedAt?: string;
  dispensedBy?: string;
  /** Kurato-style regimen (optional — derived when missing). */
  purpose?: string;
  timesPerDay?: number;
  doseSlots?: DoseSlot[];
  slotTimes?: Partial<Record<DoseSlot, string>>;
  /** ISO dates of doses taken this week (YYYY-MM-DD:slot). */
  takenKeys?: string[];
  adherencePct?: number;
  supplyDays?: number;
  refillsLeft?: number;
  status?: 'active' | 'stopped';
  stoppedReason?: string;
}

export interface RadiographRecord {
  id: string;
  patientId: string;
  date: string;
  type: 'OPG' | 'Periapical' | 'Bitewing' | 'CBCT';
  toothFdi?: number;
  findings: string;
  clinician: string;
}

export type MarkerColor = '#ef4444' | '#f59e0b' | '#3b82f6' | '#10b981';

export interface ToothMarker3D {
  id: string;
  position: [number, number, number];
  toothFdi?: number;
  color: MarkerColor;
  label: string;
  timestamp: string;
}

export interface ClinicalSnapshot {
  id: string;
  patientId: string;
  timestamp: string;
  clinician: string;
  viewMode: DentalViewMode;
  imageDataUrl: string;
  caption: string;
  markedTeeth: number[];
  markerCount: number;
}

export type AngleClass = 'Class I' | 'Class II Div 1' | 'Class II Div 2' | 'Class III';
export type SkeletalClass = 'Skeletal I' | 'Skeletal II' | 'Skeletal III';
export type OrthoPhase = 'Leveling & Aligning' | 'Working & Space Closure' | 'Finishing & Detailing' | 'Retention';

export interface CephMetrics {
  sna: number;   // normal ~82°
  snb: number;   // normal ~80°
  anb: number;   // normal ~2°
  fma: number;   // normal ~25°
  impa: number;  // normal ~90°
  u1Pp: number;  // normal ~110°
  eLineUpper: number; // mm, normal ~ -4mm
  eLineLower: number; // mm, normal ~ -2mm
}

export interface OrthoVisitLog {
  id: string;
  date: string;
  phase: OrthoPhase;
  upperWire: string;
  lowerWire: string;
  elastics: string;
  procedures: string;
  clinician: string;
  nextRecallWeeks: number;
}

export interface AboOgsScores {
  alignment: number; // 0 = ideal, deductions
  marginalRidges: number;
  buccolingualInclination: number;
  occlusalContacts: number;
  occlusalRelations: number;
  overjet: number;
  interproximalContacts: number;
  rootAngulation: number;
}

export interface FacialAnatomyRecord {
  profile: 'Straight' | 'Convex' | 'Concave';
  verticalThirds: 'Balanced' | 'Long Lower Face' | 'Short Lower Face';
  symmetry: 'Symmetric' | 'Mild Chin Deviation (L)' | 'Mild Chin Deviation (R)';
  lipCompetence: 'Competent' | 'Potentially Competent' | 'Incompetent';
  nasolabialAngle: number; // normal ~90-110°
  smileArc: 'Consonant' | 'Flat' | 'Reverse';
  incisorDisplayMm: number;
  tmjStatus: 'Normal (No Clicking)' | 'Right Click' | 'Left Click' | 'Bilateral Crepitus';
  airway: 'Patent Nasal' | 'Mouth Breathing / Constricted';
}

export interface OrthoCase {
  active: boolean;
  appliance: string;
  startDate: string;
  estimatedMonths: number;
  currentPhase: OrthoPhase;
  angleClass: AngleClass;
  skeletalClass: SkeletalClass;
  iotnDhc: 1 | 2 | 3 | 4 | 5;
  iotnAc: number; // 1-10
  overjetMm: number;
  overbiteMm: number;
  midline: string;
  ceph: CephMetrics;
  aboOgs: AboOgsScores;
  facial?: FacialAnatomyRecord;
  visits: OrthoVisitLog[];
}

export type DentalDepartment =
  | 'Endodontics'
  | 'Oral Surgery (OMFS)'
  | 'Prosthodontics'
  | 'Orthodontics'
  | 'Periodontics'
  | 'Implantology'
  | 'Pediatric & Family'
  | 'Restorative'
  | 'Oral Radiology'
  | 'Military Readiness';

export interface SpecialtyRecord {
  id: string;
  patientId: string;
  department: DentalDepartment;
  toothFdi?: number;
  summary: string;
  metrics: Record<string, string>;
  clinician: string;
  date: string;
}

export type ClinicalPhotoSlot =
  | 'Front (Extraoral)'
  | 'Side Profile (Extraoral)'
  | 'Front Smile (Extraoral)'
  | 'Inside: Front Occlusion'
  | 'Inside: Right Buccal'
  | 'Inside: Left Buccal'
  | 'Inside: Upper Occlusal'
  | 'Inside: Lower Occlusal'
  | 'Other Clinical Photo';

export interface ClinicalPhoto {
  id: string;
  patientId: string;
  slot: ClinicalPhotoSlot;
  department: DentalDepartment | 'Orthodontics' | 'General';
  imageDataUrl: string;
  notes: string;
  clinician: string;
  timestamp: string;
}

export interface Patient {
  id: string;
  category: PatientCategory;
  cid: string;
  serviceNo: string;
  rank: string;
  name: string;
  unit: string;
  age: number;
  gender: 'M' | 'F';
  phone: string;
  email?: string;
  telegramHandle?: string;
  bloodGroup: string;
  allergies: string[];
  systemicConditions: string[];
  readinessClass: ReadinessClass;
  lastVisit: string;
  teeth: Record<number, ToothRecord>;
  soapNotes: SoapNote[];
  perioRecords: PerioRecord[];
  prescriptions: Prescription[];
  radiographs: RadiographRecord[];
  markers3D: ToothMarker3D[];
  snapshots: ClinicalSnapshot[];
  photos?: ClinicalPhoto[];
  ortho?: OrthoCase;
  specialtyRecords?: SpecialtyRecord[];
}

export type AppointmentStatus =
  | 'pending-approval'
  | 'scheduled'
  | 'checked-in'
  | 'in-chair'
  | 'completed'
  | 'cancelled';

export type AppointmentPriority = 'Routine' | 'Urgent' | 'Field Emergency';

export interface Appointment {
  id: string;
  patientId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  durationMin: number;
  chair: 'Chair 1 (Main)' | 'Chair 2 (Surgery)' | 'Chair 3 (Triage)';
  officer: string;
  nurse?: string;
  procedure: string;
  toothFdi?: number;
  priority: AppointmentPriority;
  status: AppointmentStatus;
  checkedInVia?: 'QR' | 'Desk' | 'Portal';
  callLog?: string;
  notes?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'doctor' | 'nurse' | 'pharmacy';
  specialty: string;
  onDuty: boolean;
  patientsTreated: number;
  proceduresLogged: number;
  callsScheduled: number;
  rating: number;
}

export interface PharmacyItem {
  id: string;
  name: string;
  genericName: string;
  strength: string;
  dosageForm: 'Capsule' | 'Tablet' | 'Solution' | 'Cartridge' | 'Gel';
  category: 'Antibiotic' | 'Analgesic' | 'Antiseptic' | 'Anesthetic' | 'Supplement';
  stock: number;
  reorderLevel: number;
  unit: string;
  batchNo: string;
  expiry: string;
  storage: 'Room (15–25°C)' | 'Controlled Vault' | 'Cold (2–8°C)';
  controlled?: boolean;
}

export interface DispenseAuditEntry {
  id: string;
  dispatchNo: string;
  regNo: string;
  patientId: string;
  patientName: string;
  cid: string;
  medication: string;
  dosageTiming: string;
  mealInstruction: 'After Meal' | 'Before Meal' | 'With Food' | 'Anytime';
  batchNo: string;
  expiry: string;
  prescribedQty: string;
  dispensedQty: string;
  prescriber: string;
  pharmacist: string;
  counseled: boolean;
  timestamp: string;
}

export interface StockLedgerEntry {
  id: string;
  itemId: string;
  medicineName: string;
  type: 'IN' | 'OUT';
  qty: number;
  batchNo: string;
  expiry: string;
  dispatchNo?: string;
  actor: string;
  timestamp: string;
}

export interface DoorQrLocation {
  id: string;
  label: string;
  chair: string;
  department: string;
  code: string;
  scansToday: number;
}

export interface HospitalTenant {
  id: string;
  name: string;
  code: string;
  city: string;
  branches: string[];
}

export interface DepartmentConfig {
  id: string;
  name: string;
  motherDept: string;
  category: 'Clinical' | 'Lab' | 'Pharmacy' | 'Admin';
  active: boolean;
}

export interface StaffAccount {
  id: string;
  name: string;
  role: UserRole;
  loginEmail: string;
  loginPin: string;
  motherDept: string;
  specializedDept: string;
  hospitalId: string;
  branchName: string;
  onDuty: boolean;
}

export interface LabReading {
  parameter: string;
  value: string;
  unit: string;
  normalRange: string;
  flag: 'Normal' | 'High' | 'Low' | 'Critical';
}

export interface LabOrder {
  id: string;
  patientId: string;
  orderedBy: string;
  department: string;
  tests: string[];
  sampleId: string;
  sampleType: 'Whole Blood (EDTA)' | 'Serum' | 'Urine' | 'Swab' | 'Saliva / Tissue';
  priority: 'Routine' | 'Urgent';
  status: 'ordered' | 'sample-collected' | 'results-entered' | 'doctor-verified';
  orderedAt: string;
  collectedAt?: string;
  reportedAt?: string;
  verifiedAt?: string;
  readings: LabReading[];
  labNotes?: string;
  doctorNotes?: string;
  sentToPharmacy?: boolean;
}

export interface PatientFollowUp {
  id: string;
  patientId: string;
  date: string;
  painScore: number;
  feeling: 'Better' | 'Same' | 'Worse';
  note: string;
  reviewedBy?: string;
}

export interface ClinicalMessage {
  id: string;
  fromName: string;
  fromRole: UserRole;
  toRole: UserRole | 'all';
  patientId?: string;
  subject: string;
  body: string;
  timestamp: string;
  read: boolean;
}

export interface ToothMetadata {
  fdi: number;
  universal: number;
  name: string;
  shortName: string;
  arch: ArchType;
  quadrant: 1 | 2 | 3 | 4;
  category: ToothCategory;
  position: [number, number, number];
  rotationY: number;
  scale: [number, number, number];
}
