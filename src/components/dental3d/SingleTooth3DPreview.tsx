import React, { useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { ToothMetadata, ToothRecord } from '../../types/dental';
import { STATUS_CONFIG } from '../../data/teethMetadata';
import { getSculptedCrownGeometry, getSculptedRootGeometry } from './toothGeometry';
import { useIsLightTheme } from '../../hooks/useIsLightTheme';

interface SingleTooth3DPreviewProps {
  meta: ToothMetadata;
  record: ToothRecord;
  tall?: boolean;
}

export const SingleTooth3DPreview: React.FC<SingleTooth3DPreviewProps> = ({
  meta,
  record,
  tall = false,
}) => {
  const isLight = useIsLightTheme();
  const statusCfg = STATUS_CONFIG[record.status];
  const isUpper = meta.arch === 'upper';
  const rootDir = isUpper ? 1 : -1;
  const [sx, sy, sz] = meta.scale;

  const crownGeo = useMemo(
    () => getSculptedCrownGeometry(meta.category, meta.scale, isUpper),
    [meta.category, meta.scale, isUpper]
  );
  const rootGeoMain = useMemo(() => getSculptedRootGeometry(sx, sy, 0.03), [sx, sy]);
  const rootGeoLeft = useMemo(() => getSculptedRootGeometry(sx * 0.85, sy, -0.05), [sx, sy]);
  const rootGeoRight = useMemo(() => getSculptedRootGeometry(sx * 0.85, sy, 0.05), [sx, sy]);

  const crownColor =
    record.status === 'healthy'
      ? '#f7f4ec'
      : record.status === 'caries'
      ? '#f4ece8'
      : record.status === 'filling'
      ? '#f2f4f8'
      : statusCfg.color;

  const rootColor =
    record.status === 'implant' ? '#94a3b8' : record.status === 'rct' ? '#c084fc' : '#e4dac5';

  return (
    <div
      className={`${
        tall ? 'h-44 lg:h-[360px] mb-0' : 'h-36 mb-3'
      } w-full rounded-2xl overflow-hidden border border-slate-800 bg-gradient-to-b from-[#081022] to-[#040812] relative`}
    >
      <Canvas camera={{ position: [0.6, 0.35, 1.85], fov: 36 }} dpr={[1, 2]}>
        <color attach="background" args={[isLight ? '#eef2ff' : '#060c1a']} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 4]} intensity={1.5} color="#fffcf5" />
        <directionalLight position={[-3, -2, 2]} intensity={0.8} color="#bae6fd" />
        <Environment resolution={128}>
          <Lightformer intensity={2.4} position={[0, 3, 3]} scale={[4, 2, 1]} color="#ffffff" />
          <Lightformer intensity={1.4} position={[-3, 0, 2]} scale={[2, 3, 1]} color="#e0f2fe" />
        </Environment>

        <group scale={1.35} position={[0, isUpper ? -0.22 : 0.22, 0]}>
          {record.status === 'missing' ? (
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[sx * 0.35, 0.035, 12, 28]} />
              <meshStandardMaterial color="#64748b" transparent opacity={0.65} />
            </mesh>
          ) : (
            <>
              <mesh geometry={crownGeo}>
                <meshPhysicalMaterial
                  color={crownColor}
                  vertexColors={record.status === 'healthy'}
                  emissive={statusCfg.emissive}
                  emissiveIntensity={record.status === 'healthy' ? 0 : 0.2}
                  roughness={record.status === 'crown' ? 0.14 : 0.16}
                  metalness={record.status === 'crown' ? 0.72 : 0.02}
                  clearcoat={1.0}
                  clearcoatRoughness={0.06}
                />
              </mesh>

              {(record.status === 'caries' ||
                record.status === 'filling' ||
                record.status === 'fracture') && (
                <mesh position={[0, -rootDir * (sy * 0.34), sz * 0.08]} scale={[1.1, 0.55, 1.1]}>
                  <sphereGeometry args={[sx * 0.22, 16, 12]} />
                  <meshPhysicalMaterial
                    color={statusCfg.color}
                    emissive={statusCfg.color}
                    emissiveIntensity={0.45}
                    roughness={0.22}
                    clearcoat={0.8}
                  />
                </mesh>
              )}

              {record.status === 'implant' ? (
                <group position={[0, rootDir * (sy * 0.58), 0]}>
                  <mesh rotation={[isUpper ? 0 : Math.PI, 0, 0]}>
                    <cylinderGeometry args={[sx * 0.22, sx * 0.14, sy * 1.05, 16]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.88} roughness={0.22} />
                  </mesh>
                  {[-0.25, -0.05, 0.15, 0.35].map((offset, idx) => (
                    <mesh
                      key={idx}
                      position={[0, rootDir * offset * sy, 0]}
                      rotation={[Math.PI / 2, 0, 0]}
                    >
                      <torusGeometry args={[sx * 0.21, 0.022, 8, 18]} />
                      <meshStandardMaterial color="#14b8a6" metalness={0.8} roughness={0.25} />
                    </mesh>
                  ))}
                </group>
              ) : meta.category === 'molar' ? (
                <>
                  <mesh
                    geometry={rootGeoLeft}
                    position={[-sx * 0.16, rootDir * (sy * 0.56), sz * 0.08]}
                    rotation={[isUpper ? 0 : Math.PI, 0, 0.14 * rootDir]}
                  >
                    <meshPhysicalMaterial color={rootColor} roughness={0.35} clearcoat={0.25} />
                  </mesh>
                  <mesh
                    geometry={rootGeoRight}
                    position={[sx * 0.16, rootDir * (sy * 0.56), sz * 0.08]}
                    rotation={[isUpper ? 0 : Math.PI, 0, -0.14 * rootDir]}
                  >
                    <meshPhysicalMaterial color={rootColor} roughness={0.35} clearcoat={0.25} />
                  </mesh>
                  <mesh
                    geometry={rootGeoMain}
                    position={[0, rootDir * (sy * 0.56), -sz * 0.14]}
                    rotation={[isUpper ? -0.12 : Math.PI + 0.12, 0, 0]}
                  >
                    <meshPhysicalMaterial color={rootColor} roughness={0.35} clearcoat={0.25} />
                  </mesh>
                </>
              ) : (
                <mesh
                  geometry={rootGeoMain}
                  position={[0, rootDir * (sy * 0.56), 0]}
                  rotation={[isUpper ? 0 : Math.PI, 0, 0]}
                >
                  <meshPhysicalMaterial color={rootColor} roughness={0.35} clearcoat={0.25} />
                </mesh>
              )}
            </>
          )}
        </group>

        <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={1.8} />
      </Canvas>

      <span className="absolute bottom-1.5 left-2.5 px-2 py-0.5 rounded bg-slate-950/75 border border-slate-800 text-[9px] text-slate-400 pointer-events-none">
        3D Tooth Close-Up • Drag to inspect cusps & roots
      </span>
    </div>
  );
};
