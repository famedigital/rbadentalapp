import * as THREE from 'three';

const skullCache = new Map<string, THREE.BufferGeometry>();

function gauss2(x: number, y: number, cx: number, cy: number, sx: number, sy: number): number {
  const dx = (x - cx) / sx;
  const dy = (y - cy) / sy;
  return Math.exp(-(dx * dx + dy * dy));
}

/**
 * Generates a continuous sculpted anatomical Cranium + Midface + Maxilla
 * (no floating primitive rings or cones).
 */
export function getSculptedCraniumGeometry(): THREE.BufferGeometry {
  const key = 'cranium-v1';
  const cached = skullCache.get(key);
  if (cached) return cached;

  const geo = new THREE.SphereGeometry(2.9, 52, 42);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Cranial vault proportions (elongated anteroposteriorly, narrower temples)
    x *= 0.92;
    y *= 1.12;
    z *= 1.12;

    // Cut/taper bottom of skull at maxillary occlusal base (y < 0.75)
    if (y < 0.75 && z < 0.6) {
      // Posterior cranial base / occipital curve
      y = 0.75 + (y - 0.75) * 0.35;
    }

    let socketDarkness = 0;

    if (z > 0.2) {
      // Anterior facial skeleton
      z *= 0.88;

      // Supraorbital brow ridge
      z += gauss2(x, y, 0, 2.25, 1.5, 0.32) * 0.32;

      // Deep orbital eye sockets
      const orbL = gauss2(x, y, -1.05, 1.65, 0.56, 0.44);
      const orbR = gauss2(x, y, 1.05, 1.65, 0.56, 0.44);
      z -= (orbL + orbR) * 0.72;
      socketDarkness = Math.max(socketDarkness, Math.min(1, (orbL + orbR) * 1.4));

      // Zygomatic arches (cheekbones)
      z += gauss2(x, y, -1.65, 1.05, 0.55, 0.4) * 0.34;
      z += gauss2(x, y, 1.65, 1.05, 0.55, 0.4) * 0.34;

      // Nasal bone bridge + piriform nasal cavity
      z += gauss2(x, y, 0, 1.68, 0.24, 0.42) * 0.42;
      const nasalCavity = gauss2(x, y, 0, 1.05, 0.32, 0.36);
      z -= nasalCavity * 0.58;
      socketDarkness = Math.max(socketDarkness, Math.min(1, nasalCavity * 1.5));

      // Maxillary alveolar ridge (above upper teeth)
      if (y < 1.15) {
        const alveolar = gauss2(x, y, 0, 0.72, 1.65, 0.42);
        z += alveolar * 0.38;
      }
    }

    // Clamp bottom of maxilla so upper teeth emerge cleanly
    if (y < 0.62 && z > -0.6) {
      y = 0.62;
    }

    pos.setXYZ(i, x, y + 0.65, z - 0.45);

    // Ivory bone shading with darker orbital/nasal cavities
    const shade = 1 - socketDarkness * 0.58;
    colors[i * 3] = 0.91 * shade;
    colors[i * 3 + 1] = 0.86 * shade;
    colors[i * 3 + 2] = 0.77 * shade;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  skullCache.set(key, geo);
  return geo;
}

/**
 * Generates an anatomical Mandible (U-shaped body, chin/pogonion, ascending rami & condyles).
 */
export function getSculptedMandibleGeometry(): THREE.BufferGeometry {
  const key = 'mandible-v1';
  const cached = skullCache.get(key);
  if (cached) return cached;

  const pts = [
    new THREE.Vector3(-2.45, 0.85, -2.35), // Left condyle
    new THREE.Vector3(-2.42, -0.35, -2.25), // Left ramus
    new THREE.Vector3(-2.25, -1.42, -1.85), // Left gonial angle
    new THREE.Vector3(-1.82, -1.65, -0.2),  // Left body
    new THREE.Vector3(0, -1.82, 1.98),      // Chin / Pogonion
    new THREE.Vector3(1.82, -1.65, -0.2),   // Right body
    new THREE.Vector3(2.25, -1.42, -1.85),  // Right gonial angle
    new THREE.Vector3(2.42, -0.35, -2.25),  // Right ramus
    new THREE.Vector3(2.45, 0.85, -2.35),   // Right condyle
  ];
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 56, 0.34, 16, false);

  // Sculpt chin prominence & flatten inner lingual aspect
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    if (z > 1.4 && Math.abs(x) < 0.85) {
      // Mental protuberance (chin)
      z += gauss2(x, y, 0, -1.85, 0.65, 0.35) * 0.25;
      y -= gauss2(x, y, 0, -1.9, 0.65, 0.35) * 0.14;
    }
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  skullCache.set(key, geo);
  return geo;
}
