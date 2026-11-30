import type { ToothCategory, ToothMetadata, ToothStatus } from '../types/dental';

export const STATUS_CONFIG: Record<
  ToothStatus,
  {
    label: string;
    short: string;
    color: string;
    emissive: string;
    badgeBg: string;
    badgeText: string;
    border: string;
  }
> = {
  healthy: {
    label: 'Healthy',
    short: 'OK',
    color: '#f1f5f9',
    emissive: '#000000',
    badgeBg: 'bg-emerald-500/15',
    badgeText: 'text-emerald-300',
    border: 'border-emerald-500/30',
  },
  caries: {
    label: 'Caries',
    short: 'CAR',
    color: '#ef4444',
    emissive: '#7f1d1d',
    badgeBg: 'bg-red-500/20',
    badgeText: 'text-red-300',
    border: 'border-red-500/40',
  },
  filling: {
    label: 'Restoration',
    short: 'FIL',
    color: '#3b82f6',
    emissive: '#1e3a8a',
    badgeBg: 'bg-blue-500/20',
    badgeText: 'text-blue-300',
    border: 'border-blue-500/40',
  },
  crown: {
    label: 'Crown',
    short: 'CRN',
    color: '#d4af37',
    emissive: '#78350f',
    badgeBg: 'bg-amber-500/20',
    badgeText: 'text-amber-300',
    border: 'border-amber-500/40',
  },
  rct: {
    label: 'Root Canal',
    short: 'RCT',
    color: '#a855f7',
    emissive: '#581c87',
    badgeBg: 'bg-purple-500/20',
    badgeText: 'text-purple-300',
    border: 'border-purple-500/40',
  },
  implant: {
    label: 'Implant',
    short: 'IMP',
    color: '#14b8a6',
    emissive: '#134e4a',
    badgeBg: 'bg-teal-500/20',
    badgeText: 'text-teal-300',
    border: 'border-teal-500/40',
  },
  fracture: {
    label: 'Fracture',
    short: 'FRX',
    color: '#f97316',
    emissive: '#7c2d12',
    badgeBg: 'bg-orange-500/20',
    badgeText: 'text-orange-300',
    border: 'border-orange-500/40',
  },
  impacted: {
    label: 'Impacted',
    short: 'IPC',
    color: '#ec4899',
    emissive: '#831843',
    badgeBg: 'bg-pink-500/20',
    badgeText: 'text-pink-300',
    border: 'border-pink-500/40',
  },
  missing: {
    label: 'Missing / Ext',
    short: 'MIS',
    color: '#334155',
    emissive: '#000000',
    badgeBg: 'bg-slate-700/40',
    badgeText: 'text-slate-400',
    border: 'border-slate-600/40',
  },
};

interface ToothTemplate {
  num: number; // 1..8 from midline
  name: string;
  shortName: string;
  category: ToothCategory;
  scale: [number, number, number];
}

const TEMPLATES: ToothTemplate[] = [
  { num: 1, name: 'Central Incisor', shortName: 'CI', category: 'incisor', scale: [0.42, 0.56, 0.32] },
  { num: 2, name: 'Lateral Incisor', shortName: 'LI', category: 'incisor', scale: [0.36, 0.52, 0.3] },
  { num: 3, name: 'Canine', shortName: 'C', category: 'canine', scale: [0.42, 0.62, 0.38] },
  { num: 4, name: '1st Premolar', shortName: 'P1', category: 'premolar', scale: [0.43, 0.52, 0.44] },
  { num: 5, name: '2nd Premolar', shortName: 'P2', category: 'premolar', scale: [0.44, 0.5, 0.45] },
  { num: 6, name: '1st Molar', shortName: 'M1', category: 'molar', scale: [0.58, 0.52, 0.56] },
  { num: 7, name: '2nd Molar', shortName: 'M2', category: 'molar', scale: [0.55, 0.49, 0.54] },
  { num: 8, name: '3rd Molar (Wisdom)', shortName: 'M3', category: 'molar', scale: [0.5, 0.45, 0.48] },
];

function computeArchPosition(
  arch: 'upper' | 'lower',
  side: 'right' | 'left',
  indexFromMidline: number // 0..7
): { position: [number, number, number]; rotationY: number } {
  // Angle from midline (0) to posterior (7) along a realistic dental U-arch
  const t = indexFromMidline / 7;
  const angle = 0.09 + t * 1.32; // radians from anterior midline
  const radiusX = arch === 'upper' ? 2.42 : 2.24;
  const radiusZ = arch === 'upper' ? 3.25 : 3.08;

  const signX = side === 'right' ? -1 : 1; // Patient's right is viewer's left (-X)
  const x = signX * Math.sin(angle) * radiusX;
  const z = Math.cos(angle) * radiusZ - 1.15;
  const y = arch === 'upper' ? 0.68 : -0.68;

  // Rotate tooth so buccal face points outward along arch normal
  const rotationY = signX * angle;

  return { position: [x, y, z], rotationY };
}

function getUniversalNumber(quadrant: 1 | 2 | 3 | 4, num: number): number {
  if (quadrant === 1) return 9 - num; // 18->1, 11->8
  if (quadrant === 2) return 8 + num; // 21->9, 28->16
  if (quadrant === 3) return 25 - num; // 38->17, 31->24
  return 24 + num; // 41->25, 48->32
}

export const TEETH_METADATA: ToothMetadata[] = (() => {
  const list: ToothMetadata[] = [];

  const configs: Array<{
    quadrant: 1 | 2 | 3 | 4;
    arch: 'upper' | 'lower';
    side: 'right' | 'left';
    prefix: string;
  }> = [
    { quadrant: 1, arch: 'upper', side: 'right', prefix: 'Upper Right' },
    { quadrant: 2, arch: 'upper', side: 'left', prefix: 'Upper Left' },
    { quadrant: 3, arch: 'lower', side: 'left', prefix: 'Lower Left' },
    { quadrant: 4, arch: 'lower', side: 'right', prefix: 'Lower Right' },
  ];

  for (const cfg of configs) {
    TEMPLATES.forEach((tpl, idx) => {
      const fdi = cfg.quadrant * 10 + tpl.num;
      const { position, rotationY } = computeArchPosition(cfg.arch, cfg.side, idx);
      list.push({
        fdi,
        universal: getUniversalNumber(cfg.quadrant, tpl.num),
        name: `${cfg.prefix} ${tpl.name}`,
        shortName: tpl.shortName,
        arch: cfg.arch,
        quadrant: cfg.quadrant,
        category: tpl.category,
        position,
        rotationY,
        scale: tpl.scale,
      });
    });
  }

  return list;
})();

export const TEETH_BY_FDI: Record<number, ToothMetadata> = Object.fromEntries(
  TEETH_METADATA.map((t) => [t.fdi, t])
);
