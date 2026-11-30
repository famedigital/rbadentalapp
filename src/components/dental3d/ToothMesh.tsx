import React, { useMemo } from 'react';
import * as THREE from 'three';
import type { ToothMetadata, ToothRecord } from '../../types/dental';
import { STATUS_CONFIG } from '../../data/teethMetadata';
import { getSculptedCrownGeometry, getSculptedRootGeometry } from './toothGeometry';

interface ToothMeshProps {
  meta: ToothMetadata;
  record: ToothRecord;
  isSelected: boolean;
  isXray: boolean;
  isMarkingMode: boolean;
  onSelect: (fdi: number) => void;
  onMarkPoint: (point: [number, number, number], fdi: number) => void;
}

export const ToothMesh: React.FC<ToothMeshProps> = ({
  meta,
  record,
  isSelected,
  isXray,
  isMarkingMode,
  onSelect,
  onMarkPoint,
}) => {
  const statusCfg = STATUS_CONFIG[record.status];
  const isUpper = meta.arch === 'upper';
  const rootDir = isUpper ? 1 : -1;
  const isMissing = record.status === 'missing';
  const isImpacted = record.status === 'impacted';
  const isImplant = record.status === 'implant';
  const isRct = record.status === 'rct';

  const [sx, sy, sz] = meta.scale;

  const crownGeo = useMemo(
    () => getSculptedCrownGeometry(meta.category, meta.scale, isUpper),
    [meta.category, meta.scale, isUpper]
  );

  const rootGeoMain = useMemo(() => getSculptedRootGeometry(sx, sy, 0.03), [sx, sy]);
  const rootGeoLeft = useMemo(() => getSculptedRootGeometry(sx * 0.85, sy, -0.05), [sx, sy]);
  const rootGeoRight = useMemo(() => getSculptedRootGeometry(sx * 0.85, sy, 0.05), [sx, sy]);

  const impactedTilt = isImpacted ? (meta.quadrant === 2 || meta.quadrant === 3 ? -0.52 : 0.52) : 0;

  const crownColor = isXray
    ? '#38bdf8'
    : record.status === 'healthy'
    ? '#f7f4ec'
    : record.status === 'caries'
    ? '#f4ece8'
    : record.status === 'filling'
    ? '#f2f4f8'
    : statusCfg.color;

  const rootColor = isImplant ? '#94a3b8' : isRct ? '#c084fc' : '#e4dac5';

  return (
    <group
      position={meta.position}
      rotation={[0, meta.rotationY, impactedTilt]}
      scale={isSelected ? 1.15 : 1}
      onClick={(e) => {
        e.stopPropagation();
        if (isMarkingMode) {
          onMarkPoint([e.point.x, e.point.y, e.point.z], meta.fdi);
        } else {
          onSelect(meta.fdi);
        }
      }}
    >
      {isMissing ? (
        // Ghosted socket outline for missing/extracted tooth
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[sx * 0.34, 0.03, 10, 24]} />
          <meshStandardMaterial
            color={isSelected ? '#f59e0b' : '#475569'}
            transparent
            opacity={0.5}
            roughness={0.6}
          />
        </mesh>
      ) : (
        <>
          {/* Sculpted Anatomical Tooth Crown */}
          <mesh geometry={crownGeo} castShadow receiveShadow>
            <meshPhysicalMaterial
              color={crownColor}
              vertexColors={!isXray && record.status === 'healthy'}
              emissive={isSelected ? '#d97706' : statusCfg.emissive}
              emissiveIntensity={isSelected ? 0.42 : record.status === 'healthy' ? 0 : 0.22}
              roughness={record.status === 'crown' ? 0.14 : 0.16}
              metalness={record.status === 'crown' ? 0.72 : 0.02}
              clearcoat={isXray ? 0.1 : 1.0}
              clearcoatRoughness={0.08}
              reflectivity={0.9}
              transparent={isXray}
              opacity={isXray ? 0.28 : 1}
            />
          </mesh>

          {/* Occlusal / Buccal Clinical Indicator (Caries / Filling / Fracture) */}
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

          {/* Titanium Implant Fixture or Anatomical Root(s) */}
          {isImplant ? (
            <group position={[0, rootDir * (sy * 0.58), 0]}>
              <mesh rotation={[isUpper ? 0 : Math.PI, 0, 0]}>
                <cylinderGeometry args={[sx * 0.22, sx * 0.14, sy * 1.05, 16]} />
                <meshStandardMaterial
                  color="#94a3b8"
                  metalness={0.88}
                  roughness={0.22}
                  transparent={isXray}
                  opacity={isXray ? 0.9 : 1}
                />
              </mesh>
              {/* Implant Threads */}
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
                <meshPhysicalMaterial
                  color={rootColor}
                  transparent={isXray}
                  opacity={isXray ? 0.72 : 0.95}
                  roughness={0.38}
                  clearcoat={0.25}
                />
              </mesh>
              <mesh
                geometry={rootGeoRight}
                position={[sx * 0.16, rootDir * (sy * 0.56), sz * 0.08]}
                rotation={[isUpper ? 0 : Math.PI, 0, -0.14 * rootDir]}
              >
                <meshPhysicalMaterial
                  color={rootColor}
                  transparent={isXray}
                  opacity={isXray ? 0.72 : 0.95}
                  roughness={0.38}
                  clearcoat={0.25}
                />
              </mesh>
              <mesh
                geometry={rootGeoMain}
                position={[0, rootDir * (sy * 0.56), -sz * 0.14]}
                rotation={[isUpper ? -0.12 : Math.PI + 0.12, 0, 0]}
              >
                <meshPhysicalMaterial
                  color={rootColor}
                  transparent={isXray}
                  opacity={isXray ? 0.72 : 0.95}
                  roughness={0.38}
                  clearcoat={0.25}
                />
              </mesh>
            </>
          ) : (
            <mesh
              geometry={rootGeoMain}
              position={[0, rootDir * (sy * 0.56), 0]}
              rotation={[isUpper ? 0 : Math.PI, 0, 0]}
            >
              <meshPhysicalMaterial
                color={rootColor}
                transparent={isXray}
                opacity={isXray ? 0.75 : 0.95}
                roughness={0.38}
                clearcoat={0.25}
              />
            </mesh>
          )}
        </>
      )}

      {/* Selection Ring */}
      {isSelected && (
        <mesh position={[0, -rootDir * (sy * 0.52), 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[sx * 0.56, sx * 0.68, 28]} />
          <meshBasicMaterial color="#f59e0b" side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  );
};
