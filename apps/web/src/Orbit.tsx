import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useMotionValueEvent, useReducedMotion, type MotionValue } from "motion/react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
type Props = {
  entries: { color: string; fraction: number }[];
  index: number;
  turn: MotionValue<number>;
  offset: MotionValue<number>;
  choose: (i: number) => void;
};
// Bend each rounded rib around the central axis. Final rib angles use
// unrounded shares, including the two very narrow reserve/asset slices.
function makeGeometry(span: number) {
  const g = new RoundedBoxGeometry(span * 2, 0.84, 1.26, 2, Math.min(0.046, span * 0.84));
  const v = g.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const a = v.getX(i) / 2,
      r = 1.91 + v.getZ(i);
    v.setXYZ(i, r * Math.sin(a), v.getY(i), r * Math.cos(a));
  }
  g.computeVertexNormals();
  return g;
}
function Ribs({ entries, index, turn, offset, choose }: Props) {
  const ref = useRef<T.Group>(null!);
  const { size, invalidate } = useThree();
  const reduce = useReducedMotion();
  const slices = useMemo(() => {
    let a = 0;
    return entries.map((d) => {
      const span = d.fraction * Math.PI * 2;
      const count = Math.max(1, Math.round(d.fraction * 140));
      const start = a;
      a += span;
      const rib = makeGeometry(((span - Math.min(0.012, span * 0.15)) / count) * 0.965);
      const parts = Array.from({ length: count }, (_, j) =>
        rib.clone().rotateY(start + (span / count) * (j + 0.5)),
      );
      const geo = mergeGeometries(parts);
      rib.dispose();
      parts.forEach((p) => p.dispose());
      return { color: d.color, geo };
    });
  }, [entries]);
  useLayoutEffect(() => () => slices.forEach((s) => s.geo.dispose()), [slices]);
  useMotionValueEvent(turn, "change", () => invalidate());
  useMotionValueEvent(offset, "change", () => invalidate());
  useFrame((_, delta) => {
    const obj = ref.current,
      dt = Math.min(delta, 0.05);
    const angle = turn.get() + offset.get() - 0.62;
    obj.rotation.y = reduce ? angle : T.MathUtils.damp(obj.rotation.y, angle, 28, dt);
    let moving = Math.abs(obj.rotation.y - angle) > 0.0003;
    obj.children.forEach((child, i) => {
      const y = i === index ? 0.29 : 0;
      child.position.y = reduce ? y : T.MathUtils.damp(child.position.y, y, 17, dt);
      if (Math.abs(child.position.y - y) > 0.0003) moving = true;
    });
    if (moving) invalidate();
  });
  return (
    <group
      scale={Math.min(size.width / 5.65, size.height / 4.5)}
      rotation={[0.61, 0, -0.115, "ZXY"]}
    >
      <group ref={ref} rotation-y={turn.get() + offset.get() - 0.62}>
        {slices.map(({ color, geo }, i) => (
          <group
            key={i}
            onClick={(e) => {
              e.stopPropagation();
              if (e.delta < 6) choose(i);
            }}
          >
            <mesh geometry={geo}>
              <meshStandardMaterial color={color} metalness={0.09} roughness={0.32} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
export default function Orbit(props: Props) {
  return (
    <Canvas
      orthographic
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [0, 0, 500], near: 1, far: 900 }}
      gl={{ antialias: true, alpha: true, toneMapping: T.NoToneMapping }}
    >
      <hemisphereLight args={["#fffafa", "#ccbacc", 1.13]} />
      <directionalLight position={[-3, 6, 4]} intensity={2.2} />
      <directionalLight position={[3, 4, -4]} intensity={1.75} />
      <directionalLight position={[4, 0, 2]} intensity={0.65} />
      <Ribs {...props} />
    </Canvas>
  );
}
