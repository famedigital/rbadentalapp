import React, { useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { Camera } from 'lucide-react';
import { TEETH_METADATA } from '../../data/teethMetadata';
import {
  getScallopedGingivaGeometry,
  getSculptedCrownGeometry,
  getSculptedRootGeometry,
} from '../dental3d/toothGeometry';
import { getLifelikeFaceGeometry } from './faceGeometry';
import { useDentalStore } from '../../store/useDentalStore';
import { useIsLightTheme } from '../../hooks/useIsLightTheme';
import type { OrthoCase } from '../../types/dental';

interface OrthoAnatomy3DProps {
  ortho: OrthoCase;
}

type CamPreset =
  | 'threeQuarter'
  | 'frontal'
  | 'rightBuccal'
  | 'leftBuccal'
  | 'upperOcclusal'
  | 'lowerOcclusal';

const ArchwireTube: React.FC<{ arch: 'upper' | 'lower'; offsetZ: number }> = ({
  arch,
  offsetZ,
}) => {
  const geo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const radiusX = arch === 'upper' ? 2.53 : 2.35;
    const radiusZ = arch === 'upper' ? 3.39 : 3.21;
    const y = arch === 'upper' ? 0.54 : -0.54;
    for (let i = -12; i <= 12; i++) {
      const angle = (i / 12) * 1.36;
      pts.push(
        new THREE.Vector3(Math.sin(angle) * radiusX, y, Math.cos(angle) * radiusZ - 1.15 + offsetZ)
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    return new THREE.TubeGeometry(curve, 40, 0.022, 10, false);
  }, [arch, offsetZ]);

  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.15} />
    </mesh>
  );
};

/**
 * Clean digital orthodontic study model bases (Upper & Lower scalloped gingiva)
 * matching Shining 3D / Ortho Share 3D clinical presentation.
 */
const StudyModelGingiva: React.FC<{
  mandibleOffsetZ: number;
  jawOpenOffset: number;
}> = ({ mandibleOffsetZ, jawOpenOffset }) => {
  const upperGingiva = useMemo(() => getScallopedGingivaGeometry('upper'), []);
  const lowerGingiva = useMemo(() => getScallopedGingivaGeometry('lower'), []);

  return (
    <group>
      {/* Upper Scalloped Gingiva & Alveolar Base */}
      <mesh geometry={upperGingiva} position={[0, jawOpenOffset, 0]}>
        <meshPhysicalMaterial
          color="#d9828f"
          roughness={0.32}
          clearcoat={0.6}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Lower Scalloped Gingiva & Alveolar Base */}
      <group position={[0, -jawOpenOffset, mandibleOffsetZ]}>
        <mesh geometry={lowerGingiva}>
          <meshPhysicalMaterial
            color="#d9828f"
            roughness={0.32}
            clearcoat={0.6}
            transparent
            opacity={0.92}
          />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Clean, medical-grade Bellus3D / Dolphin3D translucent facial profile scan
 * (calm, smooth surface without uncanny eyeballs).
 */
const MedicalFaceScan: React.FC<{ mandibleOffsetZ: number; isLight: boolean }> = ({
  mandibleOffsetZ,
  isLight,
}) => {
  const faceGeo = useMemo(() => getLifelikeFaceGeometry(mandibleOffsetZ), [mandibleOffsetZ]);

  return (
    <mesh geometry={faceGeo}>
      <meshPhysicalMaterial
        color={isLight ? '#e8c4b4' : '#f0cbbd'}
        roughness={0.42}
        clearcoat={0.18}
        sheen={0.4}
        sheenColor="#fda4af"
        transparent
        opacity={0.26}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};

export const OrthoAnatomy3D: React.FC<OrthoAnatomy3DProps> = ({ ortho }) => {
  const patients = useDentalStore((s) => s.patients);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const openPhotoSheet = useDentalStore((s) => s.openPhotoSheet);

  const patient = patients.find((p) => p.id === activePatientId) ?? patients[0];
  const allPhotos = patient.photos ?? [];
  const sidePhoto = allPhotos.find((p) => p.slot === 'Side Profile (Extraoral)');
  const frontPhoto = allPhotos.find((p) => p.slot === 'Front (Extraoral)');
  const smilePhoto = allPhotos.find((p) => p.slot === 'Front Smile (Extraoral)');
  const insidePhoto = allPhotos.find((p) => p.slot.startsWith('Inside:'));

  const [showSoftTissue, setShowSoftTissue] = useState(false);
  const [showGingiva, setShowGingiva] = useState(true);
  const [showBraces, setShowBraces] = useState(true);
  const [showAboHeatmap, setShowAboHeatmap] = useState(true);
  const [showMidlineGrid, setShowMidlineGrid] = useState(true);
  const [openBiteView, setOpenBiteView] = useState(false);
  const [camPreset, setCamPreset] = useState<CamPreset>('threeQuarter');
  const isLight = useIsLightTheme();

  const totalOgsDeductions = Object.values(ortho.aboOgs).reduce((a, b) => a + b, 0);
  const aboPassStatus =
    totalOgsDeductions <= 27
      ? { label: 'ABO PASS', cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' }
      : totalOgsDeductions <= 35
      ? { label: 'BORDERLINE', cls: 'bg-amber-500/20 text-amber-300 border-amber-400/40' }
      : { label: 'NEEDS FINISHING', cls: 'bg-rose-500/20 text-rose-300 border-rose-400/40' };

  const mandibleOffsetZ =
    ortho.skeletalClass === 'Skeletal II'
      ? -0.26
      : ortho.skeletalClass === 'Skeletal III'
      ? 0.28
      : 0;

  const jawOpenOffset =
    openBiteView || camPreset === 'upperOcclusal' || camPreset === 'lowerOcclusal' ? 0.85 : 0;

  const cameraPosition: [number, number, number] =
    camPreset === 'rightBuccal'
      ? [11.5, 0.3, 0.8]
      : camPreset === 'leftBuccal'
      ? [-11.5, 0.3, 0.8]
      : camPreset === 'upperOcclusal'
      ? [0, 11.5, 0.6]
      : camPreset === 'lowerOcclusal'
      ? [0, -11.5, 0.6]
      : camPreset === 'frontal'
      ? [0, 0.4, 11.8]
      : [7.6, 1.8, 10.6];

  const getAboToothColor = (category: string): string => {
    if (!showAboHeatmap) return '#f7f4ec';
    if (category === 'incisor' || category === 'canine') {
      if (ortho.aboOgs.alignment >= 4 || ortho.aboOgs.overjet >= 4) return '#fda4af';
      if (ortho.aboOgs.alignment >= 2 || ortho.aboOgs.overjet >= 2) return '#fde68a';
    }
    if (category === 'molar' || category === 'premolar') {
      if (ortho.aboOgs.occlusalRelations >= 4 || ortho.aboOgs.marginalRidges >= 4) return '#fda4af';
      if (ortho.aboOgs.occlusalContacts >= 2 || ortho.aboOgs.buccolingualInclination >= 2) return '#fde68a';
    }
    return '#ecfdf5';
  };

  return (
    <div className="space-y-2.5 h-full flex flex-col">
      {/* Controls Bar: 6 Standard ABO Camera Views + Study Model Overlays */}
      <div className="flex items-center justify-between gap-1.5 flex-wrap shrink-0">
        <div className="flex gap-1 flex-wrap">
          {[
            { id: 'threeQuarter', label: '3/4' },
            { id: 'frontal', label: 'Frontal' },
            { id: 'rightBuccal', label: 'R Buccal' },
            { id: 'leftBuccal', label: 'L Buccal' },
            { id: 'upperOcclusal', label: 'Upper Occl' },
            { id: 'lowerOcclusal', label: 'Lower Occl' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setCamPreset(p.id as CamPreset)}
              className={`px-2 py-1 rounded-xl text-[10px] font-bold border transition cursor-pointer ${
                camPreset === p.id
                  ? 'gemini-btn border-transparent'
                  : 'glass-card text-slate-300 border-white/10'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1 flex-wrap">
          {[
            { label: 'ABO Heatmap', active: showAboHeatmap, toggle: () => setShowAboHeatmap((v) => !v) },
            { label: 'Midline Grid', active: showMidlineGrid, toggle: () => setShowMidlineGrid((v) => !v) },
            { label: 'Open Bite', active: openBiteView, toggle: () => setOpenBiteView((v) => !v) },
            { label: 'Braces', active: showBraces, toggle: () => setShowBraces((v) => !v) },
            { label: 'Gingiva', active: showGingiva, toggle: () => setShowGingiva((v) => !v) },
            { label: 'Face Scan', active: showSoftTissue, toggle: () => setShowSoftTissue((v) => !v) },
          ].map((l) => (
            <button
              key={l.label}
              type="button"
              onClick={l.toggle}
              className={`px-2 py-1 rounded-xl text-[10px] font-semibold border transition cursor-pointer ${
                l.active
                  ? 'bg-sky-500/20 text-sky-200 border-sky-400/40'
                  : 'bg-white/5 text-slate-500 border-white/10'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3D ABO Orthodontic Study Model Canvas — Full Mobile Height */}
      <div className="h-[52dvh] min-h-[340px] lg:h-auto lg:flex-1 lg:min-h-[380px] w-full rounded-2xl overflow-hidden border border-white/10 bg-[#050814] relative">
        {/* Top-Left Live ABO-OGS HUD */}
        <div className="absolute top-2.5 left-2.5 right-2.5 z-10 flex items-center justify-between gap-2 pointer-events-none">
          <div className="px-2.5 py-1 rounded-xl bg-slate-950/80 border border-white/10 backdrop-blur-md flex items-center gap-2">
            <span className="text-[10px] font-extrabold text-white">
              ABO-OGS: {totalOgsDeductions} pts
            </span>
            <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-extrabold border ${aboPassStatus.cls}`}>
              {aboPassStatus.label}
            </span>
          </div>
          {showAboHeatmap && (
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-xl bg-slate-950/80 border border-white/10 text-[9px] text-slate-300">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> 0 pt
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-400" /> 1 pt
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-400" /> 2+ pts
              </span>
            </div>
          )}
        </div>

        <Canvas key={camPreset} camera={{ position: cameraPosition, fov: 32 }} dpr={[1, 2]}>
          <color attach="background" args={[isLight ? '#eef2ff' : '#050814']} />
          <ambientLight intensity={0.75} />
          <directionalLight position={[6, 8, 7]} intensity={1.45} color="#fffcf5" />
          <directionalLight position={[-6, 3, 5]} intensity={0.85} color="#dbeafe" />
          <pointLight position={[0, -2, 6]} intensity={0.4} color="#fde68a" />
          <Environment resolution={128}>
            <Lightformer intensity={2.1} position={[0, 5, 5]} scale={[6, 3, 1]} color="#ffffff" />
            <Lightformer intensity={1.4} position={[-5, 1, 3]} scale={[3, 4, 1]} color="#e0f2fe" />
          </Environment>

          {showGingiva && (
            <StudyModelGingiva
              mandibleOffsetZ={mandibleOffsetZ}
              jawOpenOffset={jawOpenOffset}
            />
          )}

          <group>
            {TEETH_METADATA.map((meta) => {
              const isUpper = meta.arch === 'upper';
              const [sx, sy, sz] = meta.scale;
              const crownGeo = getSculptedCrownGeometry(meta.category, meta.scale, isUpper);
              const rootGeo = getSculptedRootGeometry(sx, sy, 0.02);
              const zOffset = isUpper ? 0 : mandibleOffsetZ;
              const yOffset = isUpper ? jawOpenOffset : -jawOpenOffset;
              const rootDir = isUpper ? 1 : -1;
              const toothColor = getAboToothColor(meta.category);

              return (
                <group
                  key={meta.fdi}
                  position={[
                    meta.position[0],
                    meta.position[1] + yOffset,
                    meta.position[2] + zOffset,
                  ]}
                  rotation={[0, meta.rotationY, 0]}
                >
                  <mesh geometry={crownGeo}>
                    <meshPhysicalMaterial
                      color={toothColor}
                      vertexColors
                      roughness={0.16}
                      clearcoat={1.0}
                      clearcoatRoughness={0.06}
                    />
                  </mesh>
                  <mesh
                    geometry={rootGeo}
                    position={[0, rootDir * (sy * 0.56), 0]}
                    rotation={[isUpper ? 0 : Math.PI, 0, 0]}
                  >
                    <meshPhysicalMaterial color="#e4dac5" roughness={0.38} clearcoat={0.25} />
                  </mesh>
                  {showBraces && (
                    <mesh position={[0, 0, sz * 0.49]}>
                      <boxGeometry args={[0.11, 0.11, 0.05]} />
                      <meshStandardMaterial color="#e2e8f0" metalness={0.75} roughness={0.2} />
                    </mesh>
                  )}
                </group>
              );
            })}

            {showBraces && (
              <>
                <group position={[0, jawOpenOffset, 0]}>
                  <ArchwireTube arch="upper" offsetZ={0} />
                </group>
                <group position={[0, -jawOpenOffset, 0]}>
                  <ArchwireTube arch="lower" offsetZ={mandibleOffsetZ} />
                </group>
              </>
            )}
          </group>

          {showSoftTissue && (
            <MedicalFaceScan mandibleOffsetZ={mandibleOffsetZ} isLight={isLight} />
          )}

          {showMidlineGrid && (
            <group>
              {/* Sagittal Dental Midline Reference */}
              <Line
                points={[
                  [0, -2.4, 3.1],
                  [0, 2.4, 3.1],
                ]}
                color="#38bdf8"
                lineWidth={1.6}
              />
              {/* Occlusal Plane Reference */}
              <Line
                points={[
                  [-3.1, 0, 0.2],
                  [3.1, 0, 0.2],
                ]}
                color="#10b981"
                lineWidth={1.4}
              />
              {/* Sagittal Occlusal Depth Line */}
              <Line
                points={[
                  [0, 0, -2.8],
                  [0, 0, 3.1],
                ]}
                color="#f59e0b"
                lineWidth={1.3}
              />
            </group>
          )}

          <OrbitControls
            target={[0, 0.15, 0]}
            enablePan={false}
            minDistance={4.8}
            maxDistance={18}
          />
        </Canvas>

        {/* Legend Overlay */}
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
          <span className="px-2 py-0.5 rounded-lg bg-slate-950/80 border border-white/10 text-[9px] text-slate-300">
            {ortho.skeletalClass} • {ortho.angleClass}
          </span>
          {showMidlineGrid && (
            <span className="px-2 py-0.5 rounded-lg bg-slate-950/80 border border-white/10 text-[9px] text-sky-300">
              Midline (Blue) • Occlusal Plane (Green) • AP Axis (Gold)
            </span>
          )}
        </div>
      </div>

      {/* Real Patient Multi-Angle Photos Strip (Front, Side, Smile, Inside) */}
      <div className="shrink-0 p-2.5 rounded-2xl glass-card space-y-2">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold text-sky-200">
              Real Patient Photos (All Sides)
            </p>
            <p className="text-[9px] text-slate-400">
              Click Front, Side Profile, Smile & Inside Teeth to compare with 3D anatomy
            </p>
          </div>
          <button
            type="button"
            onClick={openPhotoSheet}
            className="px-2.5 py-1.5 rounded-xl gemini-btn text-[10px] font-bold flex items-center gap-1 shrink-0 active:scale-95"
          >
            <Camera className="w-3 h-3" />
            Click All Sides
          </button>
        </div>

        <div className="grid grid-cols-4 gap-1.5">
          {[
            { label: 'Front', photo: frontPhoto },
            { label: 'Side Profile', photo: sidePhoto },
            { label: 'Smile', photo: smilePhoto },
            { label: 'Inside Teeth', photo: insidePhoto },
          ].map((slot) => (
            <button
              key={slot.label}
              type="button"
              onClick={openPhotoSheet}
              className="h-14 rounded-xl bg-white/5 border border-white/10 overflow-hidden flex flex-col items-center justify-center relative hover:border-sky-400/40 transition"
            >
              {slot.photo ? (
                <>
                  <img
                    src={slot.photo.imageDataUrl}
                    alt={slot.label}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-0 inset-x-0 bg-black/70 text-[8px] font-bold text-white py-0.5 text-center">
                    {slot.label}
                  </span>
                </>
              ) : (
                <>
                  <Camera className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-[8px] text-slate-400 font-semibold mt-0.5">
                    + {slot.label}
                  </span>
                </>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
