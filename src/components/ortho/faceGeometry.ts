import * as THREE from 'three';

const faceCache = new Map<string, THREE.BufferGeometry>();

function gaussian2D(x: number, y: number, cx: number, cy: number, sx: number, sy: number): number {
  const dx = (x - cx) / sx;
  const dy = (y - cy) / sy;
  return Math.exp(-(dx * dx + dy * dy));
}

/**
 * Generates a continuous, anatomically sculpted 3D human head & face mesh
 * with brow ridge, eye sockets, nasal bridge/tip/wings, cheekbones, lips,
 * mentolabial sulcus, chin, and vertex-colored skin/lip tones.
 */
export function getLifelikeFaceGeometry(mandibleOffsetZ: number): THREE.BufferGeometry {
  const key = mandibleOffsetZ.toFixed(2);
  const cached = faceCache.get(key);
  if (cached) return cached;

  const geo = new THREE.SphereGeometry(3.35, 52, 44);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);

    // Base human head proportions (taller cranium/jaw, narrower temples)
    x *= 0.94;
    y *= 1.32;
    z *= 1.06;

    // Taper lower jaw/chin smoothly
    if (y < 0) {
      const jawTaper = Math.max(0.62, 1 + y * 0.085);
      x *= jawTaper;
    }

    // Only sculpt anterior facial features (+Z side)
    let lipMask = 0;
    let cheekWarmth = 0;

    if (z > 0.3) {
      // Flatten anterior facial plane slightly like a real human face
      z *= 0.92;

      // 1. Supraorbital brow ridge
      const brow = gaussian2D(x, y, 0, 2.35, 1.55, 0.35) * 0.28;
      z += brow;

      // 2. Orbital eye sockets (left & right)
      const eyeL = gaussian2D(x, y, -1.08, 1.75, 0.56, 0.36) * 0.42;
      const eyeR = gaussian2D(x, y, 1.08, 1.75, 0.56, 0.36) * 0.42;
      z -= eyeL + eyeR;

      // 3. Nose: bridge, dorsum, tip, and alar wings
      const noseBridge = gaussian2D(x, y, 0, 1.45, 0.28, 0.85) * 0.55;
      const noseTip = gaussian2D(x, y, 0, 0.78, 0.32, 0.28) * 0.72;
      const alarL = gaussian2D(x, y, -0.34, 0.72, 0.22, 0.18) * 0.28;
      const alarR = gaussian2D(x, y, 0.34, 0.72, 0.22, 0.18) * 0.28;
      z += noseBridge + noseTip + alarL + alarR;

      // 4. Zygomatic cheekbones
      const cheekL = gaussian2D(x, y, -1.45, 0.88, 0.68, 0.48) * 0.26;
      const cheekR = gaussian2D(x, y, 1.45, 0.88, 0.68, 0.48) * 0.26;
      z += cheekL + cheekR;
      cheekWarmth = Math.min(1, (cheekL + cheekR) * 2.2);

      // 5. Upper & Lower Lips + Philtrum + Mentolabial crease
      const upperLip = gaussian2D(x, y, 0, 0.08, 0.72, 0.19) * 0.42;
      const philtrum = gaussian2D(x, y, 0, 0.34, 0.12, 0.22) * 0.08;
      const lowerLip = gaussian2D(x, y, 0, -0.45, 0.64, 0.2) * 0.38;
      const lipParting = gaussian2D(x, y, 0, -0.18, 0.62, 0.07) * 0.24;
      const mentolabial = gaussian2D(x, y, 0, -0.88, 0.55, 0.18) * 0.22;

      // Chin (Pogonion) — shifts with patient's Skeletal Class
      const chin = gaussian2D(x, y, 0, -1.55, 0.62, 0.45) * 0.45;
      const jawShift = y < -0.25 ? mandibleOffsetZ * Math.min(1, (-y - 0.25) / 1.2) : 0;

      z += upperLip - philtrum + lowerLip - lipParting - mentolabial + chin + jawShift;

      lipMask = Math.min(1, (upperLip + lowerLip) * 1.9);
    }

    // Center head vertically around the occlusal/midface plane
    pos.setXYZ(i, x, y + 0.45, z - 0.25);

    // Realistic skin-to-vermilion-lip vertex coloring
    const baseR = 0.91 - cheekWarmth * 0.02;
    const baseG = 0.74 - cheekWarmth * 0.08;
    const baseB = 0.64 - cheekWarmth * 0.08;

    const lipR = 0.78;
    const lipG = 0.42;
    const lipB = 0.44;

    colors[i * 3] = baseR * (1 - lipMask) + lipR * lipMask;
    colors[i * 3 + 1] = baseG * (1 - lipMask) + lipG * lipMask;
    colors[i * 3 + 2] = baseB * (1 - lipMask) + lipB * lipMask;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  faceCache.set(key, geo);
  return geo;
}
