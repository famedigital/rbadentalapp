import type { CareTeam, Department, Facility, Organization } from '../types/hospital';

/** Slim demo auth context — clinical seed lives in `seedData` / useDentalStore. */

export const DEMO_ORG: Organization = {
  id: 'org-rba',
  slug: 'rba-medical',
  name: 'RBA Medical Corps',
  orgType: 'military',
};

export const DEMO_FACILITIES: Facility[] = [
  {
    id: 'fac-thimphu',
    organizationId: DEMO_ORG.id,
    slug: 'thimphu',
    name: 'RBA Hospital Thimphu',
    region: 'Thimphu',
  },
  {
    id: 'fac-regional',
    organizationId: DEMO_ORG.id,
    slug: 'regional',
    name: 'RBA Regional Dental Unit',
    region: 'Eastern Bhutan',
  },
];

export const DEMO_DEPARTMENTS: Department[] = [
  { id: 'd-endo', key: 'endo', name: 'Endodontics', module: 'dental', enabled: true },
  { id: 'd-omfs', key: 'omfs', name: 'Oral Surgery (OMFS)', module: 'dental', enabled: true },
  { id: 'd-prostho', key: 'prostho', name: 'Prosthodontics', module: 'dental', enabled: true },
  { id: 'd-ortho', key: 'ortho', name: 'Orthodontics', module: 'dental', enabled: true },
  { id: 'd-perio', key: 'perio', name: 'Periodontics', module: 'dental', enabled: true },
  { id: 'd-readiness', key: 'readiness', name: 'Military Readiness', module: 'dental', enabled: true },
  { id: 'd-medicine', key: 'medicine', name: 'General Medicine', module: 'medicine', enabled: false },
  { id: 'd-surgery', key: 'surgery', name: 'General Surgery', module: 'surgery', enabled: false },
  { id: 'd-emergency', key: 'emergency', name: 'Emergency', module: 'emergency', enabled: false },
  { id: 'd-lab', key: 'lab', name: 'Laboratory', module: 'lab', enabled: false },
];

export const DEMO_CARE_TEAMS: CareTeam[] = [
  {
    id: 'ct-endo',
    facilityId: 'fac-thimphu',
    departmentId: 'd-endo',
    leadDoctorUserId: 'user-pema',
    pairedNurseUserId: 'user-dechen',
    leadDoctorName: 'Capt. Dr. Pema Wangmo',
    pairedNurseName: 'Sgt. Dechen Yangzom',
  },
  {
    id: 'ct-omfs',
    facilityId: 'fac-thimphu',
    departmentId: 'd-omfs',
    leadDoctorUserId: 'user-tashi',
    pairedNurseUserId: 'user-kinley',
    leadDoctorName: 'Lt. Dr. Tashi Tobgay',
    pairedNurseName: 'Cpl. Kinley Wangmo',
  },
  {
    id: 'ct-prostho',
    facilityId: 'fac-thimphu',
    departmentId: 'd-prostho',
    leadDoctorUserId: 'user-karma',
    pairedNurseUserId: 'user-dechen',
    leadDoctorName: 'Maj. Dr. Karma Dorji',
    pairedNurseName: 'Sgt. Dechen Yangzom',
  },
];

export const LOGIN_PRESETS = [
  {
    id: 'doctor-endo',
    role: 'doctor' as const,
    label: 'Doctor — Endodontics',
    dept: 'endo',
    name: 'Capt. Dr. Pema Wangmo',
    userId: 'user-pema',
  },
  {
    id: 'doctor-omfs',
    role: 'doctor' as const,
    label: 'Doctor — OMFS',
    dept: 'omfs',
    name: 'Lt. Dr. Tashi Tobgay',
    userId: 'user-tashi',
  },
  {
    id: 'nurse-endo',
    role: 'nurse' as const,
    label: 'Nurse — Endodontics (paired)',
    dept: 'endo',
    name: 'Sgt. Dechen Yangzom',
    userId: 'user-dechen',
  },
  {
    id: 'pharmacy',
    role: 'pharmacy' as const,
    label: 'Pharmacy',
    dept: null,
    name: 'Hav. Sangay Dorji',
    userId: 'user-sangay',
  },
  {
    id: 'patient',
    role: 'patient' as const,
    label: 'Patient portal',
    dept: null,
    name: 'Capt. Jigme Singye Wangchuk',
    userId: 'user-patient-1',
  },
  {
    id: 'admin',
    role: 'platform_superadmin' as const,
    label: 'SuperAdmin',
    dept: null,
    name: 'Platform Admin',
    userId: 'user-admin',
  },
];
