import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMotionValueEvent, type MotionValue } from "motion/react";
import { useRef, useLayoutEffect, useMemo } from "react";
import { MathUtils, Group, Shape } from "three";
import type { Layer } from "./Sculpture";

// A common footprint makes height proportional to the unrounded weight.
const outline = new Shape();
outline.moveTo(-0.87, -1.22);
for (let i = 0; i < 4; i++) {
  const c = Math.cos((i * Math.PI) / 2),
    s = Math.sin((i * Math.PI) / 2);
  const point = (x: number, y: number): [number, number] => [x * c - y * s, x * s + y * c];
  outline.lineTo(...point(0.87, -1.22));
  outline.bezierCurveTo(...point(1.11, -1.22), ...point(1.22, -1.11), ...point(1.22, -0.87));
}
type Props = {
  rows: Layer[];
  active: number;
  choose: (i: number) => void;
  angle: MotionValue<number>;
  progress: MotionValue<number>;
  open: boolean;
};
function Layers({ rows, active, choose, angle, progress, open }: Props) {
  const ref = useRef<Group>(null!);
  const { size, invalidate } = useThree();
  const geometry = useMemo(
    () =>
      rows.map((r) => {
        const h = 2.35 * r.fraction,
          bevel = Math.min(0.045, h * 0.22);
        return {
          depth: Math.max(0.00001, h - bevel * 2),
          bevelSegments: 4,
          bevelSize: bevel,
          bevelThickness: bevel,
          curveSegments: 8,
        };
      }),
    [rows],
  );
  useLayoutEffect(() => {
    invalidate();
  }, [open, active, invalidate]);
  useMotionValueEvent(angle, "change", () => invalidate());
  useMotionValueEvent(progress, "change", () => invalidate());
  useFrame((_, delta) => {
    const stack = ref.current;
    const t = progress.get();
    const gap = open ? 0.18 : 0.026;
    const pitch = 0.29 + t * 0.13;

    let cursor = (2.35 + gap * (rows.filter((r) => r.fraction > 0).length - 1)) / 2;
    let moving = false;
    const ease = (from: number, to: number) => {
      const value = MathUtils.damp(from, to, 15, Math.min(0.05, delta));
      if (Math.abs(value - to) < 0.0004) return to;
      moving = true;
      return value;
    };
    // Flatten the viewing angle as the slices separate to expose the small shares.
    stack.rotation.set(
      ease(stack.rotation.x, open ? pitch * 0.55 : pitch),
      angle.get() + 0.53 + t * 0.34,
      0,
      "XYZ",
    );
    stack.scale.setScalar(
      ease(stack.scale.x, Math.min(size.width / 5.12, size.height / (open ? 5.5 : 4.15))),
    );
    stack.children.forEach((child, i) => {
      const h = rows[i].fraction * 2.35;
      const lift = active === i ? 0.36 : 0;
      child.position.set(
        ease(child.position.x, lift * Math.cos(stack.rotation.y)),
        ease(child.position.y, cursor - h / 2),
        ease(child.position.z, lift * Math.sin(stack.rotation.y)),
      );
      if (h > 0) cursor -= h + gap;
    });
    if (moving) invalidate();
  });
  return (
    <group ref={ref}>
      {rows.map((r, i) => {
        const h = 2.35 * r.fraction,
          bevel = Math.min(0.045, h * 0.22);
        return (
          <group key={r.name} visible={h > 0}>
            <mesh
              rotation-x={-Math.PI / 2}
              position-y={-h / 2 + bevel}
              onClick={(e) => {
                e.stopPropagation();
                if (e.delta < 6) choose(i);
              }}
            >
              <extrudeGeometry args={[outline, geometry[i]]} />
              <meshStandardMaterial
                color={r.color}
                roughness={0.32}
                metalness={0.09}
                emissive={r.color}
                emissiveIntensity={active === i ? 0.16 : 0.025}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
export default function Layers3D(props: Props) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 500], far: 1200 }}
      frameloop="demand"
      dpr={[1, 1.75]}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[-4, 6, 4]} intensity={2.3} />
      <directionalLight position={[3, 4, -2]} intensity={2.7} />
      <Layers {...props} />
    </Canvas>
  );
}
