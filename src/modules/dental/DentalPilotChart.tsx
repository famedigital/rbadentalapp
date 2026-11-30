import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { Suspense, useMemo, useState } from 'react';
import * as THREE from 'three';
import { getSculptedCrownGeometry } from '../../components/dental3d/toothGeometry';
import { TEETH_METADATA } from '../../data/teethMetadata';

function Arch() {
  const geos = useMemo(() => {
    return TEETH_METADATA.map((t) => ({
      meta: t,
      geo: getSculptedCrownGeometry(t.category, t.scale, t.arch === 'upper'),
    }));
  }, []);

  const [selected, setSelected] = useState<number | null>(null);

  return (
    <group>
      {geos.map(({ meta, geo }) => (
        <mesh
          key={meta.fdi}
          geometry={geo}
          position={meta.position}
          rotation={[0, meta.rotationY, 0]}
          scale={meta.scale}
          onClick={(e) => {
            e.stopPropagation();
            setSelected(meta.fdi);
          }}
        >
          <meshStandardMaterial
            color={selected === meta.fdi ? '#2d6a4f' : '#f8f5f0'}
            roughness={0.35}
            metalness={0.05}
          />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.35, 0]}>
        <circleGeometry args={[3.2, 48]} />
        <meshStandardMaterial color="#6b2d3c" transparent opacity={0.15} />
      </mesh>
    </group>
  );
}

function FaceSilhouette() {
  const geo = useMemo(() => new THREE.SphereGeometry(1.1, 32, 32), []);
  return (
    <mesh geometry={geo} position={[0, 0.2, -2.4]} scale={[1.05, 1.25, 0.85]}>
      <meshStandardMaterial color="#e8c4b0" roughness={0.8} />
    </mesh>
  );
}

/** Enterprise dental pilot chart — anatomical arch + face cue; LOD/2D fallback ready. */
export function DentalPilotChart({ fallback2d = false }: { fallback2d?: boolean }) {
  if (fallback2d) {
    return (
      <div className="h-full grid grid-cols-8 gap-1 p-4 bg-[var(--hm-mist)] content-center">
        {TEETH_METADATA.map((t) => (
          <button
            key={t.fdi}
            type="button"
            className="aspect-square rounded-lg bg-white border border-[var(--hm-line)] text-[10px] font-bold"
          >
            {t.fdi}
          </button>
        ))}
        <p className="col-span-8 text-xs text-black/55 mt-2">
          2D odontogram fallback (GPU / perf budget).
        </p>
      </div>
    );
  }

  return (
    <Canvas camera={{ position: [0, 2.5, 6.5], fov: 40 }} dpr={[1, 1.5]}>
      <color attach="background" args={['#0f1714']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 6, 3]} intensity={1.1} />
      <Suspense fallback={null}>
        <Environment preset="city" />
        <Arch />
        <FaceSilhouette />
        <ContactShadows opacity={0.35} scale={12} blur={2.5} position={[0, -0.4, 0]} />
      </Suspense>
      <OrbitControls makeDefault enablePan={false} minDistance={4} maxDistance={10} />
    </Canvas>
  );
}
