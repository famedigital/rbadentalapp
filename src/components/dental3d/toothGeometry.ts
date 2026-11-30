import * as THREE from 'three';
import type { ToothCategory } from '../../types/dental';

const crownCache = new Map<string, THREE.BufferGeometry>();
const rootCache = new Map<string, THREE.BufferGeometry>();

/**
 * Generates an anatomically sculpted 3D tooth crown using parametric vertex
 * displacement on a high-resolution closed sphere, with vertex colors for
 * natural cervical-to-incisal enamel shading.
 */
export function getSculptedCrownGeometry(
  category: ToothCategory,
  scale: [number, number, number],
  isUpper: boolean
): THREE.BufferGeometry {
  const key = `${category}-${scale.join(',')}-${isUpper ? 'U' : 'L'}`;
  const cached = crownCache.get(key);
  if (cached) return cached;

  const [sx, sy, sz] = scale;
  const geo = new THREE.SphereGeometry(0.5, 28, 24);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  // Dir: for upper teeth, occlusal/incisal is -Y, cervical is +Y.
  // For lower teeth, occlusal/incisal is +Y, cervical is -Y.
  const occDir = isUpper ? -1 : 1;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i); // -0.5..0.5 (mesial-distal)
    let y = pos.getY(i); // -0.5..0.5 (cervical-occlusal)
    let z = pos.getZ(i); // -0.5..0.5 (lingual-buccal, +Z is buccal/front)

    // Normalized height from cervical (-1) to occlusal (+1)
    const h = y * 2 * occDir; // -1 at neck, +1 at biting surface

    // Cervical constriction (CEJ tapers near the gumline)
    const cervicalTaper = h < -0.2 ? 0.76 + 0.24 * ((h + 1) / 0.8) : 1.0;

    if (category === 'incisor') {
      // Shovel shape: thinner labiolingually toward incisal edge
      const incisalFlatten = h > 0 ? 1 - 0.68 * Math.pow(Math.max(0, h), 1.3) : 1.0;
      z *= incisalFlatten;
      // Lingual fossa concavity + cingulum bulge near neck
      if (z < 0 && h > -0.2) {
        z += 0.08 * Math.sin(Math.max(0, h) * Math.PI) * (1 - Math.abs(x) * 1.4);
      }
      // Gentle labial convexity
      if (z > 0) {
        z += 0.04 * (1 - Math.abs(h));
      }
      // Slightly wider incisal mesiodistal width
      x *= cervicalTaper * (h > 0 ? 1.06 : 0.95);
    } else if (category === 'canine') {
      // Pointed cusp tip + prominent labial ridge
      const cuspPoint = h > 0.2 ? 1 - 0.52 * Math.pow(Math.max(0, (h - 0.2) / 0.8), 1.4) : 1.0;
      x *= cervicalTaper * cuspPoint;
      z *= cuspPoint * 0.95;
      if (z > 0) {
        z += 0.06 * (1 - Math.abs(x) * 1.8);
      }
      // Pull center cusp tip slightly further
      if (h > 0.5) {
        y += occDir * 0.09 * Math.max(0, 1 - (x * x + z * z) * 6);
      }
    } else if (category === 'premolar') {
      // Rounded bicuspid with buccal + lingual cusps and central groove
      x *= cervicalTaper * 0.96;
      z *= cervicalTaper * 1.04;
      if (h > 0.35) {
        const flatten = 1 - 0.35 * ((h - 0.35) / 0.65);
        y *= 0.82 + 0.18 * flatten;
        // Two cusps at +Z (buccal) and -Z (lingual), central groove at z=0
        const cuspBump = Math.pow(Math.abs(z) * 2.1, 1.5) * 0.12;
        const grooveDip = Math.exp(-z * z * 35) * 0.11;
        y += occDir * (cuspBump - grooveDip) * (1 - Math.abs(x) * 0.9);
      }
    } else {
      // Molar: broad rounded-square occlusal table with 4 cusps + cross fissures
      const squareFactor = 1 + 0.16 * (1 - Math.abs(Math.abs(x) - Math.abs(z)) * 2);
      x *= cervicalTaper * squareFactor;
      z *= cervicalTaper * squareFactor;
      if (h > 0.3) {
        // Flatten occlusal top slightly
        const excess = (h - 0.3) * 0.35;
        y -= occDir * excess * 0.45;
        // 4 cusps in quadrants (±x, ±z) with central pit & cross grooves
        const cuspHeight =
          Math.sin(Math.min(1, Math.abs(x) * 2.4) * Math.PI * 0.5) *
          Math.sin(Math.min(1, Math.abs(z) * 2.4) * Math.PI * 0.5) *
          0.11;
        const crossGroove =
          (Math.exp(-x * x * 42) + Math.exp(-z * z * 42)) * 0.065;
        y += occDir * (cuspHeight - crossGroove);
      }
    }

    // Apply real tooth proportions
    pos.setXYZ(i, x * sx * 1.08, y * sy * 1.08, z * sz * 1.08);

    // Subtle natural enamel-to-cervical-dentin-to-incisal-halo gradient
    const cervicalWarmth = Math.max(0, -h * 0.55 + 0.28);
    const incisalBlue = Math.max(0, (h - 0.6) * 0.35);
    colors[i * 3] = 0.99 - incisalBlue * 0.08;
    colors[i * 3 + 1] = 0.98 - cervicalWarmth * 0.08 - incisalBlue * 0.04;
    colors[i * 3 + 2] = 0.95 - cervicalWarmth * 0.18 + incisalBlue * 0.05;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  crownCache.set(key, geo);
  return geo;
}

const gingivaCache = new Map<string, THREE.BufferGeometry>();

/**
 * Generates a scalloped anatomical gingival arch with interdental papillae
 * that hugs the cervical necks of all 16 teeth in the upper or lower arch.
 */
export function getScallopedGingivaGeometry(arch: 'upper' | 'lower'): THREE.BufferGeometry {
  const cached = gingivaCache.get(arch);
  if (cached) return cached;

  const pts: THREE.Vector3[] = [];
  const radiusX = arch === 'upper' ? 2.42 : 2.24;
  const radiusZ = arch === 'upper' ? 3.25 : 3.08;
  const baseY = arch === 'upper' ? 1.08 : -1.08;

  for (let i = -24; i <= 24; i++) {
    const angle = (i / 24) * 1.44;
    pts.push(
      new THREE.Vector3(Math.sin(angle) * radiusX, baseY, Math.cos(angle) * radiusZ - 1.15)
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 64, 0.36, 16, false);

  // Sculpt scalloped gingival margin + interdental papillae waves
  const pos = geo.attributes.position;
  const dir = arch === 'upper' ? -1 : 1; // toward occlusal
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(x / radiusX, (z + 1.15) / radiusZ);
    // 16 teeth -> ~8 per side -> wave frequency creates papillae between teeth
    const papillaWave = Math.abs(Math.sin(angle * 11.2)) * 0.085;
    // Only pull the occlusal-facing edge of the gum
    const isOcclusalSide = arch === 'upper' ? y < baseY : y > baseY;
    if (isOcclusalSide) {
      pos.setY(i, y + dir * papillaWave);
    }
  }
  geo.computeVertexNormals();
  gingivaCache.set(arch, geo);
  return geo;
}

/**
 * Generates an organic tapered tooth root geometry.
 */
export function getSculptedRootGeometry(
  sx: number,
  sy: number,
  curveX = 0
): THREE.BufferGeometry {
  const key = `${sx.toFixed(2)}-${sy.toFixed(2)}-${curveX.toFixed(2)}`;
  const cached = rootCache.get(key);
  if (cached) return cached;

  const geo = new THREE.CylinderGeometry(sx * 0.22, sx * 0.04, sy * 1.12, 14, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    // Normalized along root height (-0.5..0.5)
    const t = Math.min(1, Math.max(0, y / (sy * 1.12) + 0.5));
    // Slight natural apical curvature
    const bend = Math.pow(1 - t, 1.8) * curveX;
    pos.setX(i, x + bend);
  }
  geo.computeVertexNormals();
  rootCache.set(key, geo);
  return geo;
}
