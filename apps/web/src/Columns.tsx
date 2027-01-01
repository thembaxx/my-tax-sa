import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Group, Vector2, MathUtils } from "three";
import { useReducedMotion } from "motion/react";
function Column({ x, height, color }: { x: number; height: number; color: string }) {
  const ref = useRef<Group>(null!);
  const reduce = useReducedMotion();
  const { invalidate } = useThree();
  const profile = useMemo(
    () => [
      new Vector2(0, 0),
      new Vector2(0.82, 0),
      new Vector2(0.876, 0.012),
      new Vector2(0.9, 0.04),
      new Vector2(0.9, 0.123),
      new Vector2(0.876, 0.15),
      new Vector2(0.82, 0.165),
      new Vector2(0, 0.165),
    ],
    [],
  );
  useFrame((_, dt) => {
    const s = ref.current.scale;
    s.y = reduce ? height : MathUtils.damp(s.y, height, 13, Math.min(0.05, dt));
    if (Math.abs(s.y - height) > 0.0001) invalidate();
  });
  return (
    <group position={[x, -1.1, 0]} ref={ref} scale-y={reduce ? height : 0.3}>
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position-y={i * 0.185}>
          <latheGeometry args={[profile, 64]} />
          <meshStandardMaterial color={color} metalness={0.14} roughness={0.33} />
        </mesh>
      ))}
    </group>
  );
}
function Pair({ heights }: { heights: number[] }) {
  const { size } = useThree();
  return (
    <group rotation-x={0.32} scale={Math.min(size.width / 5.1, size.height / 2.98)}>
      <Column x={-1.22} height={heights[0]} color="#ad94ff" />
      <Column x={1.22} height={heights[1]} color="#ffad39" />
    </group>
  );
}
export default function Columns({ heights }: { heights: number[] }) {
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 0, 600], far: 1500 }}
      frameloop="demand"
      dpr={[1, 1.6]}
    >
      <ambientLight intensity={1.15} />
      <directionalLight position={[-4, 6, 4]} intensity={2.3} />
      <directionalLight position={[3, 3, -2]} intensity={2.5} />
      <Pair heights={heights} />
    </Canvas>
  );
}
