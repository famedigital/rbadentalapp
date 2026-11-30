import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { TEETH_BY_FDI, TEETH_METADATA } from '../../data/teethMetadata';
import { useDentalStore } from '../../store/useDentalStore';
import type { DentalViewMode } from '../../types/dental';
import { ToothMesh } from './ToothMesh';
import { getScallopedGingivaGeometry } from './toothGeometry';
import { useIsLightTheme } from '../../hooks/useIsLightTheme';

function getCameraPreset(viewMode: DentalViewMode, selectedFdi: number | null): {
  pos: THREE.Vector3;
  target: THREE.Vector3;
} {
  if (selectedFdi && TEETH_BY_FDI[selectedFdi]) {
    const meta = TEETH_BY_FDI[selectedFdi];
    const [tx, ty, tz] = meta.position;
    const outDir = new THREE.Vector3(tx, 0, tz + 1.15).normalize();
    return {
      pos: new THREE.Vector3(
        tx + outDir.x * 2.5,
        ty + (meta.arch === 'upper' ? -0.4 : 0.4),
        tz + outDir.z * 2.5
      ),
      target: new THREE.Vector3(tx, ty, tz),
    };
  }

  switch (viewMode) {
    case 'upper':
      return {
        pos: new THREE.Vector3(0, -2.6, 5.2),
        target: new THREE.Vector3(0, 0.7, 0.2),
      };
    case 'lower':
      return {
        pos: new THREE.Vector3(0, 2.8, 5.2),
        target: new THREE.Vector3(0, -0.7, 0.2),
      };
    case 'occlusal':
      return {
        pos: new THREE.Vector3(0, 9.2, 1.2),
        target: new THREE.Vector3(0, 0, -0.35),
      };
    case 'xray':
    case 'full':
    default:
      return {
        pos: new THREE.Vector3(0, 0.35, 7.6),
        target: new THREE.Vector3(0, 0, 0.15),
      };
  }
}

const CameraRig: React.FC<{
  viewMode: DentalViewMode;
  selectedFdi: number | null;
  enabled: boolean;
}> = ({ viewMode, selectedFdi, enabled }) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const isAnimating = useRef(false);
  const desiredPos = useRef(new THREE.Vector3(0, 0.35, 7.6));
  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0.15));

  useEffect(() => {
    const preset = getCameraPreset(viewMode, selectedFdi);
    desiredPos.current.copy(preset.pos);
    desiredTarget.current.copy(preset.target);
    isAnimating.current = true;
  }, [viewMode, selectedFdi]);

  useFrame((_, delta) => {
    if (!isAnimating.current || !controlsRef.current) return;
    const step = Math.min(1, delta * 5.5);
    camera.position.lerp(desiredPos.current, step);
    controlsRef.current.target.lerp(desiredTarget.current, step);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.03 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.03
    ) {
      isAnimating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enabled={enabled}
      enablePan={false}
      minDistance={2.2}
      maxDistance={12}
      dampingFactor={0.08}
      enableDamping
      onStart={() => {
        isAnimating.current = false;
      }}
    />
  );
};

const GingivalArch: React.FC<{
  arch: 'upper' | 'lower';
  isXray: boolean;
  isMarkingMode: boolean;
  onMarkGingiva: (point: [number, number, number]) => void;
}> = ({ arch, isXray, isMarkingMode, onMarkGingiva }) => {
  const tubeGeo = useMemo(() => getScallopedGingivaGeometry(arch), [arch]);

  return (
    <mesh
      geometry={tubeGeo}
      onClick={(e) => {
        if (isMarkingMode) {
          e.stopPropagation();
          onMarkGingiva([e.point.x, e.point.y, e.point.z]);
        }
      }}
    >
      <meshPhysicalMaterial
        color={isXray ? '#0f172a' : '#c96574'}
        roughness={0.22}
        clearcoat={isXray ? 0 : 0.95}
        clearcoatRoughness={0.14}
        sheen={isXray ? 0 : 0.65}
        sheenColor="#fda4af"
        transparent
        opacity={isXray ? 0.14 : 0.94}
      />
    </mesh>
  );
};

export const DentalArchCanvas: React.FC<{
  captureFnRef: React.MutableRefObject<(() => string | null) | null>;
}> = ({ captureFnRef }) => {
  const patients = useDentalStore((s) => s.patients);
  const activePatientId = useDentalStore((s) => s.activePatientId);
  const selectedToothFdi = useDentalStore((s) => s.selectedToothFdi);
  const selectTooth = useDentalStore((s) => s.selectTooth);
  const viewMode = useDentalStore((s) => s.viewMode);
  const isMarkingMode = useDentalStore((s) => s.isMarkingMode);
  const activeMarkerColor = useDentalStore((s) => s.activeMarkerColor);
  const activeMarkerLabel = useDentalStore((s) => s.activeMarkerLabel);
  const add3DMarker = useDentalStore((s) => s.add3DMarker);
  const remove3DMarker = useDentalStore((s) => s.remove3DMarker);

  const patient = patients.find((p) => p.id === activePatientId) ?? patients[0];
  const isXray = viewMode === 'xray';
  const isLight = useIsLightTheme();
  const markers = patient.markers3D ?? [];

  const handleMarkPoint = (point: [number, number, number], fdi?: number) => {
    add3DMarker(patient.id, {
      position: point,
      toothFdi: fdi,
      color: activeMarkerColor,
      label: activeMarkerLabel,
    });
  };

  const visibleTeeth = useMemo(() => {
    if (viewMode === 'upper') return TEETH_METADATA.filter((t) => t.arch === 'upper');
    if (viewMode === 'lower') return TEETH_METADATA.filter((t) => t.arch === 'lower');
    return TEETH_METADATA;
  }, [viewMode]);

  return (
    <div className="w-full h-full relative">
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        onCreated={({ gl }) => {
          captureFnRef.current = () => gl.domElement.toDataURL('image/png');
        }}
        camera={{ position: [0, 0.35, 7.6], fov: 42 }}
        onPointerMissed={() => {
          if (!isMarkingMode) selectTooth(null);
        }}
        className="touch-none"
      >
        <color attach="background" args={[isXray ? '#030712' : isLight ? '#eef2ff' : '#080e1c']} />
        <ambientLight intensity={isXray ? 0.5 : 0.65} />
        <directionalLight position={[4, 6, 7]} intensity={1.55} color="#fffcf5" castShadow />
        <directionalLight position={[-5, -4, 5]} intensity={0.85} color="#dbeafe" />
        <directionalLight position={[0, 2, -6]} intensity={0.9} color="#fde68a" />
        <pointLight position={[0, 0, 4.5]} intensity={0.55} color="#fffbeb" />
        <Environment resolution={128}>
          <Lightformer intensity={2.2} position={[0, 4, 4]} scale={[6, 2, 1]} color="#ffffff" />
          <Lightformer intensity={1.4} position={[-4, 1, 3]} scale={[3, 4, 1]} color="#e0f2fe" />
          <Lightformer intensity={1.2} position={[4, -1, 3]} scale={[3, 4, 1]} color="#fef3c7" />
        </Environment>

        {viewMode !== 'lower' && (
          <GingivalArch
            arch="upper"
            isXray={isXray}
            isMarkingMode={isMarkingMode}
            onMarkGingiva={(pt) => handleMarkPoint(pt)}
          />
        )}
        {viewMode !== 'upper' && (
          <GingivalArch
            arch="lower"
            isXray={isXray}
            isMarkingMode={isMarkingMode}
            onMarkGingiva={(pt) => handleMarkPoint(pt)}
          />
        )}

        {visibleTeeth.map((meta) => {
          const record = patient.teeth[meta.fdi] ?? {
            fdi: meta.fdi,
            status: 'healthy',
            logs: [],
          };

          return (
            <ToothMesh
              key={meta.fdi}
              meta={meta}
              record={record}
              isSelected={selectedToothFdi === meta.fdi}
              isXray={isXray}
              isMarkingMode={isMarkingMode}
              onSelect={selectTooth}
              onMarkPoint={(pt, fdi) => handleMarkPoint(pt, fdi)}
            />
          );
        })}

        {/* 3D Area Markers */}
        {markers.map((mk) => (
          <mesh
            key={mk.id}
            position={mk.position}
            onClick={(e) => {
              if (isMarkingMode) {
                e.stopPropagation();
                remove3DMarker(patient.id, mk.id);
              }
            }}
          >
            <sphereGeometry args={[0.095, 16, 16]} />
            <meshStandardMaterial
              color={mk.color}
              emissive={mk.color}
              emissiveIntensity={0.8}
              roughness={0.2}
            />
          </mesh>
        ))}

        <CameraRig
          viewMode={viewMode}
          selectedFdi={selectedToothFdi}
          enabled={!isMarkingMode}
        />
      </Canvas>
    </div>
  );
};
