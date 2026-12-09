"use client";

/**
 * Hoa 3D dựng bằng three.js (không dùng ảnh): cánh hoa cong thật, có ánh sáng, đổ bóng mềm,
 * đung đưa nhẹ. Cả trang dùng MỘT canvas WebGL (<FloralCanvas />), mỗi cành hoa là một <View>
 * gắn vào ô div trên trang — nhẹ hơn nhiều so với mỗi cành một canvas.
 */

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import { wedding } from "@/wedding.config";

/* ---------------------------------------------------------------- màu */

const ACCENT = new THREE.Color(wedding.theme.accent);
const PETAL_BASE = ACCENT.clone().multiplyScalar(0.32); // đậm ở gốc cánh
const PETAL_MID = ACCENT.clone();
const PETAL_TIP = ACCENT.clone().lerp(new THREE.Color("#e9a0a8"), 0.22); // sáng ở mép
const LEAF_BASE = new THREE.Color("#3f5233");
const LEAF_TIP = new THREE.Color("#8aa06a");
const GOLD = new THREE.Color(wedding.theme.gold);

/* ---------------------------------------------------------- hình khối */

type PetalShape = {
  w: number; // bề ngang
  h: number; // chiều dài
  cup: number; // độ khum hai mép vào trong
  bend: number; // độ cong ngửa ra sau theo chiều dài
  curl: number; // độ cuộn ở chóp
  ruffle: number; // gợn sóng mép cánh
  base: THREE.Color;
  mid: THREE.Color;
  tip: THREE.Color;
  leaf?: boolean;
};

/** Một cánh hoa / chiếc lá: mặt phẳng lưới được uốn cong, tô màu theo đỉnh */
function makePetal(s: PetalShape) {
  const g = new THREE.PlaneGeometry(1, 1, 10, 16);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2; // -1..1 ngang
    const v = pos.getY(i) + 0.5; // 0..1 dọc (0 = gốc)
    // dáng: thon ở gốc, tròn đầy ở giữa-chóp (lá thì nhọn chóp)
    const width = s.leaf
      ? Math.sin(Math.PI * Math.min(1, v * 1.02)) ** 0.9
      : Math.sin(Math.PI * (0.12 + 0.78 * v)) ** 0.55 *
        (0.35 + 0.65 * Math.min(1, v * 2.2));
    const x = (u * s.w * width) / 2;
    const y = v * s.h;
    let z = s.cup * u * u * (0.25 + v) * s.w; // khum
    if (s.leaf) z = s.cup * Math.abs(u) * s.w * 0.5; // lá gập theo gân giữa
    z -= s.bend * v * v * s.h; // ngửa ra sau
    z += s.curl * Math.max(0, v - 0.72) ** 2 * s.h * 6; // cuộn chóp
    z += s.ruffle * Math.sin(u * 9 + v * 4) * v * v * s.w; // gợn mép
    pos.setXYZ(i, x, y, z);

    // màu: gốc đậm → giữa → mép sáng, viền hai bên sáng hơn một chút
    const t = Math.min(1, v * 1.15);
    if (t < 0.5) c.copy(s.base).lerp(s.mid, t / 0.5);
    else c.copy(s.mid).lerp(s.tip, (t - 0.5) / 0.5);
    c.lerp(s.tip, Math.abs(u) * 0.18 * v);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

/** Dùng chung cho mọi cành hoa trên trang */
function useAssets() {
  return useMemo(() => {
    const petal = (o: Partial<PetalShape>) =>
      makePetal({
        w: 0.62,
        h: 0.62,
        cup: 0.5,
        bend: 0.1,
        curl: 0,
        ruffle: 0.03,
        base: PETAL_BASE,
        mid: PETAL_MID,
        tip: PETAL_TIP,
        ...o,
      });
    return {
      inner: petal({ w: 0.42, h: 0.4, cup: 0.85, bend: -0.05, ruffle: 0.02 }),
      middle: petal({ w: 0.58, h: 0.55, cup: 0.6, bend: 0.08, curl: 0.04, ruffle: 0.015 }),
      outer: petal({
        w: 0.72,
        h: 0.68,
        cup: 0.35,
        bend: 0.22,
        curl: 0.12,
        ruffle: 0.025,
      }),
      bud: petal({ w: 0.36, h: 0.42, cup: 1.2, bend: 0, curl: -0.02, ruffle: 0 }),
      sepal: makePetal({
        w: 0.12,
        h: 0.22,
        cup: 0.6,
        bend: 0.25,
        curl: 0,
        ruffle: 0,
        base: LEAF_BASE,
        mid: LEAF_BASE,
        tip: LEAF_TIP,
        leaf: true,
      }),
      leaf: makePetal({
        w: 0.42,
        h: 1.1,
        cup: 0.5,
        bend: 0.18,
        curl: 0.03,
        ruffle: 0.015,
        base: LEAF_BASE,
        mid: LEAF_BASE.clone().lerp(LEAF_TIP, 0.4),
        tip: LEAF_TIP,
        leaf: true,
      }),
      petalMat: new THREE.MeshPhysicalMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        roughness: 0.55,
        sheen: 0.45,
        sheenRoughness: 0.4,
        sheenColor: new THREE.Color("#e8a3ab"),
        clearcoat: 0.15,
      }),
      leafMat: new THREE.MeshStandardMaterial({
        vertexColors: true,
        side: THREE.DoubleSide,
        roughness: 0.6,
      }),
      stemMat: new THREE.MeshStandardMaterial({
        color: "#5b4a36",
        roughness: 0.8,
      }),
      goldMat: new THREE.MeshStandardMaterial({
        color: GOLD,
        roughness: 0.35,
        metalness: 0.5,
      }),
      stamen: new THREE.SphereGeometry(0.03, 8, 8),
    };
  }, []);
}
type Assets = ReturnType<typeof useAssets>;

/** Một bông hoa nở: 3 tầng cánh xoay so le, nhuỵ vàng ở giữa. Mặt hoa hướng +Z. */
function Bloom({
  a,
  position,
  rotation,
  scale = 1,
}: {
  a: Assets;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  const layers = [
    { geo: a.outer, n: 6, open: 0.35, off: 0 },
    { geo: a.middle, n: 5, open: 0.85, off: 0.4 },
    { geo: a.inner, n: 5, open: 1.25, off: 0.15 },
  ];
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {layers.map((l, li) =>
        Array.from({ length: l.n }, (_, i) => (
          <group
            key={`${li}-${i}`}
            rotation-z={(i / l.n) * Math.PI * 2 + l.off}
            position-z={li * 0.03}
          >
            <mesh
              geometry={l.geo}
              material={a.petalMat}
              rotation-x={l.open + (i % 2) * 0.08}
            />
          </group>
        )),
      )}
      {Array.from({ length: 9 }, (_, i) => {
        const ang = (i / 9) * Math.PI * 2;
        const r = i === 0 ? 0 : 0.07;
        return (
          <mesh
            key={i}
            geometry={a.stamen}
            material={a.goldMat}
            position={[Math.cos(ang) * r, Math.sin(ang) * r, 0.16]}
          />
        );
      })}
    </group>
  );
}

function Bud({
  a,
  position,
  rotation,
  scale = 1,
}: {
  a: Assets;
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {/* 5 cánh khép lại, mặt khum quay vào trong */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation-y={(i / 5) * Math.PI * 2}>
          <group position-z={0.05} rotation-x={-0.22 - (i % 2) * 0.06}>
            <mesh geometry={a.bud} material={a.petalMat} rotation-y={Math.PI} />
          </group>
        </group>
      ))}
      {[0, 1, 2].map((i) => (
        <group key={`s${i}`} rotation-y={(i / 3) * Math.PI * 2 + 0.5}>
          <mesh
            geometry={a.sepal}
            material={a.leafMat}
            rotation-x={-0.5}
            position-z={0.04}
          />
        </group>
      ))}
    </group>
  );
}

function Leaf({
  a,
  position,
  rotation,
  scale = 1,
}: {
  a: Assets;
  position: [number, number, number];
  rotation: [number, number, number];
  scale?: number;
}) {
  return (
    <mesh
      geometry={a.leaf}
      material={a.leafMat}
      position={position}
      rotation={rotation}
      scale={scale}
    />
  );
}

function Stem({
  a,
  points,
  radius,
}: {
  a: Assets;
  points: [number, number, number][];
  radius: number;
}) {
  const geo = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
        40,
        radius,
        6,
      ),
    [points, radius],
  );
  return <mesh geometry={geo} material={a.stemMat} />;
}

/* --------------------------------------------------------- bố cục cành */

/** Cành hoa đi từ góc trên-trái (-1.6, 1.6) chéo xuống. Lật bằng scale âm cho các góc khác. */
function Spray({
  flipX,
  flipY,
  seed,
}: {
  flipX: boolean;
  flipY: boolean;
  seed: number;
}) {
  const a = useAssets();
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const t = clock.elapsedTime + seed * 2.1;
    g.current.rotation.z = Math.sin(t * 0.55) * 0.035;
    g.current.rotation.y = Math.sin(t * 0.35) * 0.22;
    g.current.rotation.x = Math.sin(t * 0.42) * 0.08;
  });
  return (
    <group scale={[flipX ? -1 : 1, flipY ? -1 : 1, 1]}>
      <group ref={g} position={[-1.7, 1.7, 0]}>
        <group position={[1.7, -1.7, 0]}>
          <Stem
            a={a}
            radius={0.028}
            points={[
              [-1.9, 1.9, -0.2],
              [-1.2, 1.15, 0],
              [-0.45, 0.45, 0.05],
              [0.4, -0.25, 0],
              [1.25, -0.95, -0.15],
            ]}
          />
          <Stem
            a={a}
            radius={0.018}
            points={[
              [-0.45, 0.45, 0.05],
              [-0.55, -0.1, 0.1],
              [-0.5, -0.65, 0.2],
            ]}
          />
          <Stem
            a={a}
            radius={0.018}
            points={[
              [0.4, -0.25, 0],
              [0.75, 0.05, 0.05],
              [1.05, 0.2, 0.1],
            ]}
          />

          <Leaf
            a={a}
            position={[-1.35, 1.3, -0.05]}
            rotation={[0.3, 0.2, -2.1]}
            scale={1.15}
          />
          <Leaf
            a={a}
            position={[-1.05, 1.0, 0]}
            rotation={[0.4, -0.3, 0.35]}
            scale={1.0}
          />
          <Leaf
            a={a}
            position={[-0.1, 0.1, 0]}
            rotation={[0.5, 0.3, -2.4]}
            scale={0.95}
          />
          <Leaf
            a={a}
            position={[0.75, -0.55, -0.05]}
            rotation={[0.3, -0.2, 0.9]}
            scale={0.85}
          />

          <Bloom
            a={a}
            position={[-1.05, 1.05, 0.15]}
            rotation={[0.15, 0.25, 0.3]}
            scale={1.25}
          />
          <Bloom
            a={a}
            position={[-0.3, 0.32, 0.25]}
            rotation={[-0.2, -0.3, -0.4]}
            scale={0.95}
          />
          <Bloom
            a={a}
            position={[0.55, -0.4, 0.1]}
            rotation={[0.35, 0.4, 0.8]}
            scale={0.75}
          />

          <Bud
            a={a}
            position={[-0.5, -0.65, 0.2]}
            rotation={[0.2, 0.3, 3.0]}
            scale={1.1}
          />
          <Bud a={a} position={[1.05, 0.2, 0.1]} rotation={[0.1, 0, -0.9]} />
          <Bud
            a={a}
            position={[1.25, -0.95, -0.15]}
            rotation={[0.2, 0.2, -2.3]}
            scale={0.85}
          />
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------- xuất ra */

export type Corner = "tl" | "tr" | "bl" | "br";

/** Ô hiển thị một cành hoa 3D; đặt ở đâu trên trang thì hoa hiện ở đó. */
export default function FlowerView({
  corner,
  className,
}: {
  corner: Corner;
  className?: string;
}) {
  const seed = useMemo(
    () => ({ tl: 0, tr: 1, bl: 2, br: 3 })[corner],
    [corner],
  );
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 0, 6.2]} fov={32} />
      <hemisphereLight args={["#fff4ea", "#5b4636", 1.1]} />
      <directionalLight
        position={[2.5, 3, 4]}
        intensity={2.2}
        color="#fff1e0"
      />
      <directionalLight
        position={[-3, -1, 2]}
        intensity={0.6}
        color="#ffd9de"
      />
      <Spray
        flipX={corner === "tr" || corner === "br"}
        flipY={corner === "bl" || corner === "br"}
        seed={seed}
      />
    </View>
  );
}

/** Canvas WebGL duy nhất vẽ mọi cành hoa — đặt một lần trên trang. */
export function FloralCanvas() {
  return (
    <Canvas
      eventSource={typeof document !== "undefined" ? document.body : undefined}
      dpr={[1, 2]}
      flat
      gl={{ antialias: true, alpha: true }}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 20 }}
    >
      <View.Port />
    </Canvas>
  );
}
