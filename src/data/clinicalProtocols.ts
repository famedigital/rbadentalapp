export interface ProcedureProtocol {
  procedure: string;
  department: string;
  durationMin: number;
  steps: string[];
  dos: string[];
  donts: string[];
}

export const CLINICAL_PROTOCOLS: ProcedureProtocol[] = [
  {
    procedure: 'Root Canal Therapy (RCT)',
    department: 'Endodontics',
    durationMin: 60,
    steps: [
      '2% Lidocaine / 4% Articaine local anesthesia + Rubber Dam isolation',
      'Access cavity preparation & electronic apex locator working length',
      'Rotary NiTi instrumentation + 2.5% NaOCl / EDTA irrigation',
      'Warm vertical gutta-percha obturation + coronal seal / crown prep',
    ],
    dos: [
      'Take prescribed analgesics/antibiotics on time as directed.',
      'Brush and floss gently around the treated tooth.',
      'Return for your permanent crown to prevent tooth fracture.',
    ],
    donts: [
      'Do NOT chew hard or sticky foods on the treated side until permanent crown is placed.',
      'Do NOT skip your follow-up appointment if temporary filling feels loose.',
    ],
  },
  {
    procedure: 'Surgical 3rd Molar / Tooth Extraction',
    department: 'Oral Surgery (OMFS)',
    durationMin: 45,
    steps: [
      'Inferior alveolar / infiltration nerve block + antiseptic rinse',
      'Atraumatic luxation / mucoperiosteal flap & sectioning if impacted',
      'Socket curettage, saline irrigation, 3-0 silk sutures & gauze compression',
    ],
    dos: [
      'Bite firmly on the sterile gauze pad for 30–45 minutes.',
      'Apply an ice pack on the cheek (15 min on, 15 min off) for the first 6 hours.',
      'Eat soft, cool foods (yogurt, soup, porridge) for 24–48 hours.',
      'Start warm saltwater rinses gently after 24 hours.',
    ],
    donts: [
      'Do NOT spit forcefully, rinse vigorously, or use a straw for 24 hours (prevents dry socket).',
      'Do NOT smoke, chew doma/betel nut, or drink alcohol for at least 72 hours.',
      'Do NOT touch the extraction site or sutures with your tongue or fingers.',
    ],
  },
  {
    procedure: 'Composite Restoration',
    department: 'Restorative',
    durationMin: 45,
    steps: [
      'Shade selection (Vita Classical) + Rubber Dam isolation',
      'Selective caries removal + selective enamel etch & universal bond',
      'Incremental nanohybrid composite layering, curing & occlusal adjustment',
    ],
    dos: [
      'Maintain twice-daily brushing with fluoridated toothpaste and daily flossing.',
      'Report any high bite or sharp edge after anesthesia wears off.',
    ],
    donts: [
      'Do NOT bite your lip, cheek, or tongue while still numb from anesthesia.',
      'Avoid excessive staining beverages (strong tea/coffee) for 24 hours.',
    ],
  },
  {
    procedure: 'Orthodontic Braces / Wire Activation',
    department: 'Orthodontics',
    durationMin: 30,
    steps: [
      'Bracket & bond integrity check + archwire progression (Cu-NiTi / TMA / SS)',
      'Ligature / powerchain / elastic vector placement & occlusal clearance check',
    ],
    dos: [
      'Brush after every meal using an orthodontic V-trim brush & interdental brush.',
      'Wear prescribed elastics full-time (20–22 hrs/day) except when eating/brushing.',
      'Use orthodontic wax if a bracket irritates your cheek.',
    ],
    donts: [
      'Do NOT bite hard foods (whole apples, nuts, ice, chhurpi) directly with front teeth.',
      'Do NOT eat sticky candies or chewing gum that can debond brackets.',
    ],
  },
  {
    procedure: 'Titanium Implant Placement',
    department: 'Implantology',
    durationMin: 60,
    steps: [
      'CBCT-guided osteotomy preparation under sterile saline irrigation',
      'Titanium fixture insertion (target 35 Ncm torque) + healing abutment / cover screw',
    ],
    dos: [
      'Complete the full antibiotic & chlorhexidine mouthwash course.',
      'Keep head elevated on 2 pillows the first night to minimize swelling.',
    ],
    donts: [
      'Do NOT disturb the surgical site or wear ill-fitting dentures over it.',
      'Do NOT smoke or perform heavy physical duty for 5–7 days.',
    ],
  },
];

export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/[^\d]/g, '');
  const normalized = digits.startsWith('975') ? digits : `975${digits}`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export function buildTelegramUrl(handleOrText: string, message: string): string {
  const clean = handleOrText.replace(/^@/, '').trim();
  if (clean) {
    return `https://t.me/${clean}?text=${encodeURIComponent(message)}`;
  }
  return `https://t.me/share/url?url=${encodeURIComponent('RBA Dental Hospital')}&text=${encodeURIComponent(
    message
  )}`;
}

export function buildEmailUrl(email: string, subject: string, body: string): string {
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;
}

export function formatPatientWhatsAppReport(params: {
  rank: string;
  name: string;
  serviceNo: string;
  readinessClass: string;
  findingsCount: number;
  latestProcedure?: string;
  prescriptions?: string[];
  nextAppointment?: string;
}): string {
  const lines = [
    `*ROYAL BHUTAN ARMY DENTAL CLINIC*`,
    `Clinical Report & Care Summary`,
    ``,
    `*Patient:* ${params.rank} ${params.name} (${params.serviceNo})`,
    `*Dental Readiness:* ${params.readinessClass}`,
    `*3D Chart Findings:* ${params.findingsCount} tooth record(s)`,
  ];
  if (params.latestProcedure) {
    lines.push(`*Latest Care:* ${params.latestProcedure}`);
  }
  if (params.prescriptions && params.prescriptions.length > 0) {
    lines.push(``, `*Prescribed Medicines:*`);
    params.prescriptions.forEach((rx) => lines.push(`• ${rx}`));
  }
  if (params.nextAppointment) {
    lines.push(``, `*Next Follow-Up:* ${params.nextAppointment}`);
  }
  lines.push(
    ``,
    `Please reply *CONFIRM* or scan the Clinic Door QR when you arrive at the hospital.`
  );
  return lines.join('\n');
}
