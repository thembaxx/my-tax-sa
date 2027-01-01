import { useRelease } from "./release";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useLayoutEffect } from "react";
import * as T from "three";
import { budget } from "../../../packages/finance";
import { useReducedMotion } from "motion/react";

export type StackProps = {
  year: number;
  spread: boolean;
  angle: number;
  pick: (n: number) => void;
  selected?: number;
  label: string;
};
function tile(h: number) {
  const b = Math.min(0.046, h * 0.44),
    s = 1.68 - b,
    r = 0.36;
  const path = new T.Shape();
  path.moveTo(-s + r, s);
  path.lineTo(s - r, s);
  path.absarc(s - r, s - r, r, Math.PI / 2, 0, true);
  path.lineTo(s, -s + r);
  path.absarc(s - r, -s + r, r, 0, -Math.PI / 2, true);
  path.lineTo(-s + r, -s);
  path.absarc(-s + r, -s + r, r, -Math.PI / 2, -Math.PI, true);
  path.lineTo(-s, s - r);
  path.absarc(-s + r, s - r, r, Math.PI, Math.PI / 2, true);
  const geo = new T.ExtrudeGeometry(path, {
    depth: h - 2 * b,
    bevelSize: b,
    bevelThickness: b,
    bevelSegments: 7,
    curveSegments: 16,
  });
  geo.center().rotateX(-Math.PI / 2);
  return geo;
}
function stamp(text: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '800 325px "Figtree Variable", Arial';
  ctx.fillStyle = "#f4ba22";
  ctx.fillText(text, 512, 210, 994);
  ctx.fillStyle = "#291900";
  ctx.fillText(text, 512, 201, 994);
  const t = new T.CanvasTexture(canvas);
  t.anisotropy = 8;
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function Layer({
  h,
  y,
  color,
  idx,
  pick,
  label,
  selected,
}: {
  h: number;
  y: number;
  color: string;
  idx: number;
  pick: StackProps["pick"];
  label: string;
  selected?: number;
}) {
  const geom = useMemo(() => tile(h), [h]);
  const tex = useMemo(() => (idx ? null : stamp(label)), [idx, label]);
  const ref = useRef<T.Group>(null!),
    red = useReducedMotion();
  useEffect(
    () => () => {
      tex?.dispose();
    },
    [tex],
  );
  const high = idx === selected;
  useFrame(({ invalidate }, dt) => {
    const obj = ref.current.position,
      to = high ? 0.4 : 0;
    obj.y = red ? y : T.MathUtils.damp(obj.y, y, 14, Math.min(dt, 0.05));
    obj.z = red ? to : T.MathUtils.damp(obj.z, to, 15, Math.min(dt, 0.05));
    if (Math.abs(obj.y - y) + Math.abs(obj.z - to) > 0.0001) invalidate();
  });
  useLayoutEffect(() => {
    ref.current.position.y = y;
  }, []);
  return (
    <group
      ref={ref}
      onClick={(e) => {
        e.stopPropagation();
        if (e.delta < 6) pick(idx);
      }}
    >
      <mesh geometry={geom}>
        <meshStandardMaterial
          color={color}
          onBeforeCompile={(shader) => {
            shader.vertexShader =
              "varying vec3 localP;\n" +
              shader.vertexShader.replace(
                "#include <begin_vertex>",
                "#include <begin_vertex>\n localP=position;",
              );
            shader.uniforms.layerHeight = { value: h };
            shader.uniforms.topLayer = { value: idx === 0 ? 1 : 0 };
            shader.fragmentShader =
              "varying vec3 localP;uniform float layerHeight;uniform float topLayer;\n" +
              shader.fragmentShader.replace(
                "#include <opaque_fragment>",
                `
 float f=clamp(localP.y/layerHeight+.5,0.,1.);
 float shade=1.-.34*pow(1.-f,4.)-.28*pow(f,5.)*(1.-topLayer);
 outgoingLight*=shade*(1.0-.10*localP.x+.09*localP.z);
 outgoingLight+=vec3(.06,.057,.068)*pow(max(dot(normal,normalize(vec3(-.34,.78,.53))),0.),15.);
 #include <opaque_fragment>`,
              );
          }}
          roughness={0.39}
          metalness={0.055}
          emissive={color}
          emissiveIntensity={high ? 0.23 : 0.025}
        />
      </mesh>
      {tex && (
        <mesh rotation-x={-Math.PI / 2} position-y={h / 2 + 0.004}>
          <planeGeometry args={[2.28, 0.855]} />
          <meshBasicMaterial transparent map={tex} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
function Sculpture({ year, angle, spread, ...p }: StackProps) {
  const ref = useRef<T.Group>(null!),
    red = useReducedMotion();
  const size = useThree((s) => s.size);
  const tiles = budget(year, useRelease().national.budget).filter((d) => d.value > 0);
  const gap = spread ? 0.205 : 0.064,
    height = 2.58;
  let y = (height + gap * (tiles.length - 1)) / 2;
  useFrame(({ invalidate }, dt) => {
    const obj = ref.current;
    const sc = Math.min(size.width, size.height) / (spread ? 6.23 : 4.96);
    obj.rotation.y = red ? angle : T.MathUtils.damp(obj.rotation.y, angle, 19, Math.min(dt, 0.05));
    obj.scale.setScalar(red ? sc : T.MathUtils.damp(obj.scale.x, sc, 15, Math.min(dt, 0.05)));
    if (Math.abs(angle - obj.rotation.y) + Math.abs(sc - obj.scale.x) > 0.001) invalidate();
  });
  useLayoutEffect(() => {
    ref.current.rotation.y = angle;
    ref.current.scale.setScalar(Math.min(size.width, size.height) / 4.96);
  }, []);
  return (
    <group rotation-x={0.448}>
      <group ref={ref}>
        {tiles.map((d, i) => {
          const h = height * d.fraction;
          y -= h + gap;
          return <Layer key={i} idx={i} color={d.color} h={h} y={y + gap + h / 2} {...p} />;
        })}
      </group>
    </group>
  );
}
export default function Stack(props: StackProps) {
  return (
    <Canvas
      orthographic
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [0, 0, 800], near: 0.1, far: 1800 }}
      gl={{ alpha: true, antialias: true, toneMapping: T.NoToneMapping }}
    >
      <hemisphereLight args={["#f9fbff", "#dfdfff", 1.35]} />
      <directionalLight position={[-4, 6, 4]} intensity={1.68} />
      <directionalLight position={[4, 3, -3]} intensity={1.36} />
      <directionalLight position={[0, 1, 5]} intensity={0.65} />
      <Sculpture {...props} />
    </Canvas>
  );
}
