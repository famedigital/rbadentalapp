export type OrgType = 'military' | 'moh' | 'other';
export type AppRole =
  | 'platform_superadmin'
  | 'org_admin'
  | 'doctor'
  | 'nurse'
  | 'pharmacy'
  | 'patient';

export type DeviceMode = 'door' | 'chair' | 'desk';

export interface Organization {
  id: string;
  slug: string;
  name: string;
  orgType: OrgType;
}

export interface Facility {
  id: string;
  organizationId: string;
  slug: string;
  name: string;
  region: string;
}

export interface Department {
  id: string;
  key: string;
  name: string;
  module: 'dental' | 'medicine' | 'surgery' | 'emergency' | 'lab' | 'pharmacy_service';
  enabled: boolean;
}

export interface CareTeam {
  id: string;
  facilityId: string;
  departmentId: string;
  leadDoctorName: string;
  pairedNurseName: string;
  leadDoctorUserId: string;
  pairedNurseUserId: string;
}

export interface Membership {
  id: string;
  userId: string;
  organizationId: string;
  facilityId: string | null;
  role: AppRole;
  primaryDepartmentKey: string | null;
  displayName: string;
}

export interface PatientAllergy {
  label: string;
  severity?: string;
}

export interface LifestyleProfile {
  tobaccoDoma: string;
  alcohol: string;
  dietSugar: string;
  oralHygiene: string;
  bruxism: string;
  occupationalRisk: string;
  notes?: string;
}

export interface Patient {
  id: string;
  organizationId: string;
  cid: string;
  serviceNo: string;
  rank: string;
  fullName: string;
  category: string;
  unit: string;
  age: number;
  gender: 'M' | 'F';
  phone: string;
  readinessClass: string;
  homeFacilityId: string;
  currentFacilityId: string;
  avatarUrl: string | null;
  visitCount: number;
  lastVisitAt: string | null;
  allergies: PatientAllergy[];
  systemicConditions: string[];
  lifestyle: LifestyleProfile;
}

export interface Encounter {
  id: string;
  organizationId: string;
  facilityId: string;
  departmentKey: string;
  patientId: string;
  status: 'scheduled' | 'checked_in' | 'in_chair' | 'completed' | 'cancelled';
  chiefComplaint: string;
  scheduledAt: string;
  careTeamId?: string;
}

export interface Referral {
  id: string;
  fromEncounterId: string;
  patientId: string;
  toDepartmentKey: string;
  reason: string;
  status: 'requested' | 'accepted' | 'completed' | 'cancelled';
}

export interface Transfer {
  id: string;
  patientId: string;
  fromFacilityId: string;
  toFacilityId: string;
  preferredDepartmentKey: string;
  clinicalSummary: string;
  status: 'draft' | 'sent' | 'in_transit' | 'accepted' | 'rejected' | 'cancelled';
}

export interface RiskAssessment {
  score: number;
  summary: string;
}

export interface TimelineEvent {
  id: string;
  at: string;
  kind: 'visit' | 'dx' | 'tx' | 'rx' | 'photo' | 'transfer' | 'referral';
  title: string;
  detail: string;
}

export interface PharmaProduct {
  id: string;
  sku: string;
  name: string;
  genericName: string;
  strength: string;
  category: string;
  barcode: string;
  reorderLevel: number;
  controlled: boolean;
}

export interface PharmaBatch {
  id: string;
  productId: string;
  facilityId: string;
  batchNo: string;
  expiry: string;
  qty: number;
}

export interface PurchaseOrder {
  id: string;
  facilityId: string;
  supplierName: string;
  status: 'draft' | 'ordered' | 'received';
  lines: Array<{ productId: string; qty: number }>;
}

export interface Prescription {
  id: string;
  patientId: string;
  facilityId: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  dispensed: boolean;
}

export interface SessionContext {
  userId: string;
  displayName: string;
  role: AppRole;
  organization: Organization;
  facility: Facility;
  departmentKey: string | null;
  careTeam: CareTeam | null;
  deviceMode: DeviceMode;
}
