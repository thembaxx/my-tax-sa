import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { SplitRow } from "./split-types";
import { SPLIT_COLS, buildTileMap } from "./split-field-data";

type SplitProps = {
  rows: SplitRow[];
  active: number;
  dark: boolean;
  onPick: (category: number) => void;
};

const STEP = 1.04;
const INTRO = 0.9;

function Tiles({ rows, active, dark, onPick }: SplitProps) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dragging = useRef(false);
  const invalidate = useThree((state) => state.invalidate);

  const map = useMemo(
    () =>
      buildTileMap(rows).flatMap((pieces, tile) =>
        pieces.map(({ offset, width, category }) => ({
          category,
          width,
          x: ((tile % SPLIT_COLS) - 4.5) * STEP + (offset + width / 2 - 0.5) * 0.92,
          y: (4.5 - Math.floor(tile / SPLIT_COLS)) * STEP,
        })),
      ),
    [rows],
  );
  const zs = useMemo(() => new Float32Array(map.length), [map]);
  const sizes = useMemo(() => new Float32Array(map.length).fill(1), [map]);
  const started = useRef(0);
  const geometry = useMemo(() => new RoundedBoxGeometry(0.94, 0.94, 0.3, 4, 0.15), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.26,
        metalness: 0.08,
        envMapIntensity: 0.4,
      }),
    [],
  );
  const helpers = useMemo(
    () => ({
      dummy: new THREE.Object3D(),
      color: new THREE.Color(),
      base: rows.map((row) => new THREE.Color(row.color)),
    }),
    [rows],
  );

  useEffect(() => {
    const stop = () => {
      dragging.current = false;
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useLayoutEffect(() => {
    const current = mesh.current;
    if (!current) return;
    const { color, base } = helpers;
    for (let index = 0; index < map.length; index += 1) {
      const { category } = map[index];
      const lit = category === active;
      color.copy(base[category]).multiplyScalar(lit ? 1 : dark ? 0.66 : 0.8);
      current.setColorAt(index, color);
    }
    current.instanceMatrix.needsUpdate = true;
    if (current.instanceColor) current.instanceColor.needsUpdate = true;
    invalidate();
  }, [active, helpers, invalidate, map, dark]);

  useFrame((state, delta) => {
    const current = mesh.current;
    if (!current) return;
    const { dummy } = helpers;
    const ease = 1 - Math.exp(-Math.min(delta, 0.05) * 17);
    // Wall-clock time: a slow device drops frames instead of stretching the entrance.
    started.current ||= performance.now();
    const age = (performance.now() - started.current) / 1000;
    let moving = age < INTRO;
    for (let index = 0; index < map.length; index += 1) {
      const { category, width, x, y } = map[index];
      const target = category === active ? 0.375 : 0;
      const next = zs[index] + (target - zs[index]) * ease;
      zs[index] = Math.abs(target - next) < 0.002 ? target : next;
      // The chosen colour grows while the rest step back, so size carries the focus as well as hue.
      const fit = category === active ? 1.03 : 0.93;
      const size = sizes[index] + (fit - sizes[index]) * ease;
      sizes[index] = Math.abs(fit - size) < 0.002 ? fit : size;
      if (zs[index] !== target || Math.abs(sizes[index] - fit) > 0.001) moving = true;
      // Tiles land diagonally once, when the field first appears.
      const wait = (x - y + 9.4) * 0.024;
      const born = Math.min(1, Math.max(0, (age - wait) / 0.32));
      const grow = Math.max(0.001, 1 - (1 - born) ** 3) * sizes[index];
      dummy.position.set(x, y, zs[index]);
      dummy.scale.set(width * grow, grow, (1 + zs[index] * 0.4) * grow);
      dummy.updateMatrix();
      current.setMatrixAt(index, dummy.matrix);
    }
    current.instanceMatrix.needsUpdate = true;
    if (moving) state.invalidate();
  });

  function pick(event: ThreeEvent<PointerEvent>) {
    if (event.instanceId === undefined) return;
    const category = map[event.instanceId]?.category;
    if (category !== undefined && category !== active) onPick(category);
  }

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, material, map.length]}
      frustumCulled={false}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        event.stopPropagation();
        dragging.current = true;
        pick(event);
      }}
      onPointerMove={(event) => {
        if (!dragging.current) return;
        event.stopPropagation();
        pick(event);
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
    />
  );
}

export default function R100Split({ rows, active, dark, onPick }: SplitProps) {
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [0, 0, 18.2], fov: 34 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y pinch-zoom" }}
    >
      <ambientLight intensity={dark ? 1.15 : 1.55} />
      <directionalLight position={[4, 6, 10]} intensity={2.4} />
      <directionalLight position={[-6, -4, 7]} intensity={0.7} />
      <Tiles rows={rows} active={active} dark={dark} onPick={onPick} />
    </Canvas>
  );
}
