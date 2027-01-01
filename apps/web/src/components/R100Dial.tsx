import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { DialRow } from "./dial-types";

const RADIUS = 2.02;
const TUBE = 0.4;
const GAP = 0.035;

type SegmentProps = {
  row: DialRow;
  start: number;
  arc: number;
  active: boolean;
};

function Segment({ row, start, arc, active }: SegmentProps) {
  const geometry = useMemo(
    () => new THREE.TorusGeometry(RADIUS, TUBE, 28, 64, Math.max(arc, 0.025)),
    [arc],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);
  const endX = RADIUS * Math.cos(arc);
  const endY = RADIUS * Math.sin(arc);
  const material = (
    <meshStandardMaterial
      color={row.color}
      roughness={0.28}
      metalness={0.2}
      emissive={row.color}
      emissiveIntensity={active ? 0.55 : 0.06}
    />
  );
  return (
    <group rotation={[0, 0, start]}>
      <mesh geometry={geometry}>{material}</mesh>
      <mesh position={[RADIUS, 0, 0]}>
        <sphereGeometry args={[TUBE, 20, 16]} />
        {material}
      </mesh>
      <mesh position={[endX, endY, 0]}>
        <sphereGeometry args={[TUBE, 20, 16]} />
        {material}
      </mesh>
    </group>
  );
}

function Ring({ rows, active, dark }: { rows: DialRow[]; active: number; dark: boolean }) {
  const group = useRef<THREE.Group>(null);
  const segments = useMemo(() => {
    let cursor = 0;
    return rows.map((row) => {
      const full = row.fraction * Math.PI * 2;
      const start = cursor + GAP / 2;
      const arc = Math.max(full - GAP, 0.025);
      const mid = cursor + full / 2;
      cursor += full;
      return { row, start, arc, mid };
    });
  }, [rows]);
  const target = useMemo(() => -Math.PI / 2 - (segments[active]?.mid ?? 0), [segments, active]);
  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    g.rotation.x += (-0.58 - g.rotation.x) * Math.min(1, delta * 5);
    const step = Math.atan2(Math.sin(target - g.rotation.z), Math.cos(target - g.rotation.z));
    g.rotation.z += step * Math.min(1, delta * 7.5);
  });
  return (
    <group ref={group} rotation={[-0.58, 0, target]}>
      <mesh>
        <torusGeometry args={[RADIUS, 0.52, 20, 96]} />
        <meshStandardMaterial
          color={dark ? "#1a1a18" : "#ded9ce"}
          roughness={0.62}
          metalness={0.35}
        />
      </mesh>
      {segments.map(({ row, start, arc }, index) => (
        <Segment key={row.name} row={row} start={start} arc={arc} active={index === active} />
      ))}
    </group>
  );
}

export default function R100Dial({
  rows,
  active,
  dark,
}: {
  rows: DialRow[];
  active: number;
  dark: boolean;
}) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ position: [0, -0.3, 8], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <ambientLight intensity={dark ? 1.35 : 1.7} />
      <directionalLight position={[3, 5, 7]} intensity={3.1} />
      <directionalLight position={[-4, -2, 4]} intensity={1.2} />
      <pointLight position={[0, 0, 5]} intensity={4} distance={18} />
      <Ring rows={rows} active={active} dark={dark} />
    </Canvas>
  );
}
