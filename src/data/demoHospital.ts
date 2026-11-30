import type {
  CareTeam,
  Department,
  Encounter,
  Facility,
  Organization,
  Patient,
  PharmaBatch,
  PharmaProduct,
  Prescription,
  PurchaseOrder,
  Referral,
  TimelineEvent,
  Transfer,
} from '../types/hospital';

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

function avatar(seed: string) {
  return `https://api.dicebear.com/9.x/notionists/svg?seed=${encodeURIComponent(seed)}&backgroundColor=e7ece8`;
}

export const DEMO_PATIENTS: Patient[] = [
  {
    id: 'pat-1',
    organizationId: DEMO_ORG.id,
    cid: '11509004218',
    serviceNo: 'RBA-10482',
    rank: 'Capt.',
    fullName: 'Jigme Singye Wangchuk',
    category: 'RBA Personnel',
    unit: 'Royal Bodyguard',
    age: 34,
    gender: 'M',
    phone: '+97517110001',
    readinessClass: 'Class 2',
    homeFacilityId: 'fac-thimphu',
    currentFacilityId: 'fac-thimphu',
    avatarUrl: avatar('jigme'),
    visitCount: 12,
    lastVisitAt: new Date().toISOString(),
    allergies: [{ label: 'Penicillin', severity: 'high' }],
    systemicConditions: ['Type 2 Diabetes'],
    lifestyle: {
      tobaccoDoma: 'Occasional doma',
      alcohol: 'Rare',
      dietSugar: 'Moderate',
      oralHygiene: 'Twice daily',
      bruxism: 'Night grinding suspected',
      occupationalRisk: 'Field deployment',
    },
  },
  {
    id: 'pat-2',
    organizationId: DEMO_ORG.id,
    cid: '11509005501',
    serviceNo: 'RBA-11820',
    rank: 'Sgt.',
    fullName: 'Sonam Tshering',
    category: 'RBA Personnel',
    unit: 'Wing 11',
    age: 29,
    gender: 'M',
    phone: '+97517110002',
    readinessClass: 'Class 1',
    homeFacilityId: 'fac-regional',
    currentFacilityId: 'fac-thimphu',
    avatarUrl: avatar('sonam'),
    visitCount: 5,
    lastVisitAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    allergies: [],
    systemicConditions: [],
    lifestyle: {
      tobaccoDoma: 'None',
      alcohol: 'None',
      dietSugar: 'Low',
      oralHygiene: 'Twice daily + floss',
      bruxism: 'None',
      occupationalRisk: 'Regular duty',
    },
  },
  {
    id: 'pat-3',
    organizationId: DEMO_ORG.id,
    cid: '11509006612',
    serviceNo: 'PUBLIC',
    rank: '',
    fullName: 'Tshering Yangden',
    category: 'Public',
    unit: '—',
    age: 41,
    gender: 'F',
    phone: '+97517110003',
    readinessClass: 'N/A',
    homeFacilityId: 'fac-thimphu',
    currentFacilityId: 'fac-thimphu',
    avatarUrl: avatar('tshering'),
    visitCount: 3,
    lastVisitAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    allergies: [{ label: 'Latex', severity: 'medium' }],
    systemicConditions: ['Hypertension'],
    lifestyle: {
      tobaccoDoma: 'None',
      alcohol: 'Occasional',
      dietSugar: 'High',
      oralHygiene: 'Once daily',
      bruxism: 'None',
      occupationalRisk: 'Desk work',
    },
  },
];

export const DEMO_ENCOUNTERS: Encounter[] = [
  {
    id: 'enc-1',
    organizationId: DEMO_ORG.id,
    facilityId: 'fac-thimphu',
    departmentKey: 'endo',
    patientId: 'pat-1',
    status: 'checked_in',
    chiefComplaint: 'Lingering cold pain #36',
    scheduledAt: new Date().toISOString(),
    careTeamId: 'ct-endo',
  },
  {
    id: 'enc-2',
    organizationId: DEMO_ORG.id,
    facilityId: 'fac-thimphu',
    departmentKey: 'omfs',
    patientId: 'pat-2',
    status: 'scheduled',
    chiefComplaint: 'Impacted 38 review',
    scheduledAt: new Date(Date.now() + 3600000).toISOString(),
    careTeamId: 'ct-omfs',
  },
  {
    id: 'enc-3',
    organizationId: DEMO_ORG.id,
    facilityId: 'fac-thimphu',
    departmentKey: 'endo',
    patientId: 'pat-3',
    status: 'in_chair',
    chiefComplaint: 'Broken temporary filling',
    scheduledAt: new Date().toISOString(),
    careTeamId: 'ct-endo',
  },
];

export const DEMO_REFERRALS: Referral[] = [
  {
    id: 'ref-1',
    fromEncounterId: 'enc-1',
    patientId: 'pat-1',
    toDepartmentKey: 'omfs',
    reason: 'Possible surgical endo / apicoectomy consult',
    status: 'requested',
  },
];

export const DEMO_TRANSFERS: Transfer[] = [
  {
    id: 'xfer-1',
    patientId: 'pat-2',
    fromFacilityId: 'fac-regional',
    toFacilityId: 'fac-thimphu',
    preferredDepartmentKey: 'omfs',
    clinicalSummary: 'Impacted 38 with intermittent swelling — refer to Thimphu OMFS.',
    status: 'accepted',
  },
];

export const DEMO_TIMELINE: Record<string, TimelineEvent[]> = {
  'pat-1': [
    {
      id: 't1',
      at: new Date().toISOString(),
      kind: 'visit',
      title: 'Endodontics check-in',
      detail: 'Lingering cold pain #36',
    },
    {
      id: 't2',
      at: new Date(Date.now() - 86400000 * 20).toISOString(),
      kind: 'dx',
      title: 'Irreversible pulpitis #36',
      detail: 'Cold lingering +, percussion mild',
    },
    {
      id: 't3',
      at: new Date(Date.now() - 86400000 * 20).toISOString(),
      kind: 'tx',
      title: 'RCT started #36',
      detail: 'Access + WL; Ca(OH)2 medicament',
    },
    {
      id: 't4',
      at: new Date(Date.now() - 86400000 * 19).toISOString(),
      kind: 'rx',
      title: 'Ibuprofen 400mg',
      detail: 'TID after meals × 3 days',
    },
  ],
};

export function riskForPatient(p: Patient): { score: number; summary: string } {
  let score = 0;
  const bits: string[] = [];
  if (p.allergies.some((a) => a.label.toLowerCase().includes('penicillin'))) {
    score += 2;
    bits.push('Penicillin allergy — use safe antibiotic path');
  }
  if (p.systemicConditions.some((c) => c.toLowerCase().includes('diabetes'))) {
    score += 3;
    bits.push('Diabetes + dental infection risk — untreated caries may progress to abscess faster');
  }
  if (p.lifestyle.tobaccoDoma !== 'None') {
    score += 2;
    bits.push('Doma/tobacco exposure — healing and perio risk elevated');
  }
  if (p.readinessClass === 'Class 2' || p.readinessClass === 'Class 3') {
    score += 1;
    bits.push('Readiness class not Class 1 — mission clearance may be delayed');
  }
  if (!bits.length) bits.push('No major automated risk flags — clinical judgment still required');
  return { score, summary: bits.join('. ') + '.' };
}

export const DEMO_PRODUCTS: PharmaProduct[] = [
  {
    id: 'prod-amx',
    sku: 'AMX-500',
    name: 'Amoxicillin 500mg',
    genericName: 'Amoxicillin',
    strength: '500 mg',
    category: 'Antibiotic',
    barcode: '8901001000011',
    reorderLevel: 100,
    controlled: false,
  },
  {
    id: 'prod-azi',
    sku: 'AZI-500',
    name: 'Azithromycin 500mg',
    genericName: 'Azithromycin',
    strength: '500 mg',
    category: 'Antibiotic',
    barcode: '8901001000028',
    reorderLevel: 60,
    controlled: false,
  },
  {
    id: 'prod-ibu',
    sku: 'IBU-400',
    name: 'Ibuprofen 400mg',
    genericName: 'Ibuprofen',
    strength: '400 mg',
    category: 'Analgesic',
    barcode: '8901001000035',
    reorderLevel: 120,
    controlled: false,
  },
  {
    id: 'prod-tra',
    sku: 'TRA-50',
    name: 'Tramadol 50mg',
    genericName: 'Tramadol',
    strength: '50 mg',
    category: 'Analgesic',
    barcode: '8901001000042',
    reorderLevel: 40,
    controlled: true,
  },
];

export const DEMO_BATCHES: PharmaBatch[] = [
  {
    id: 'bat-1',
    productId: 'prod-amx',
    facilityId: 'fac-thimphu',
    batchNo: 'RBA-AMX-26A',
    expiry: '2027-09-01',
    qty: 420,
  },
  {
    id: 'bat-2',
    productId: 'prod-azi',
    facilityId: 'fac-thimphu',
    batchNo: 'RBA-AZI-26B',
    expiry: '2027-06-01',
    qty: 180,
  },
  {
    id: 'bat-3',
    productId: 'prod-ibu',
    facilityId: 'fac-thimphu',
    batchNo: 'RBA-IBU-26C',
    expiry: '2026-12-15',
    qty: 90,
  },
  {
    id: 'bat-4',
    productId: 'prod-tra',
    facilityId: 'fac-thimphu',
    batchNo: 'RBA-TRA-26D',
    expiry: '2027-03-01',
    qty: 55,
  },
];

export const DEMO_POS: PurchaseOrder[] = [
  {
    id: 'po-1',
    facilityId: 'fac-thimphu',
    supplierName: 'Central Medical Store',
    status: 'ordered',
    lines: [{ productId: 'prod-ibu', qty: 200 }],
  },
];

export const DEMO_RX: Prescription[] = [
  {
    id: 'rx-1',
    patientId: 'pat-1',
    facilityId: 'fac-thimphu',
    medication: 'Azithromycin 500mg',
    dosage: '1 Tablet',
    frequency: 'OD',
    duration: '3 Days',
    instructions: 'Penicillin-safe alternative. Complete course.',
    dispensed: false,
  },
  {
    id: 'rx-2',
    patientId: 'pat-3',
    facilityId: 'fac-thimphu',
    medication: 'Ibuprofen 400mg',
    dosage: '1 Tablet',
    frequency: 'TID',
    duration: '3 Days',
    instructions: 'After meals',
    dispensed: false,
  },
];

export const DEMO_AUDIT = [
  {
    id: 'aud-1',
    action: 'transfer.accept',
    entityType: 'patient_transfer',
    actorName: 'Platform Admin',
    at: '2026-03-28T09:00:00+06:00',
  },
  {
    id: 'aud-2',
    action: 'rx.dispense',
    entityType: 'prescription',
    actorName: 'Hav. Sangay Dorji',
    at: '2026-03-28T10:15:00+06:00',
  },
  {
    id: 'aud-3',
    action: 'patient.view',
    entityType: 'patient',
    actorName: 'Capt. Dr. Pema Wangmo',
    at: '2026-03-28T11:02:00+06:00',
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
