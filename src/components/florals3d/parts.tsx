"use client";

/**
 * Các bộ phận hoa 3D dùng chung (cánh, bông, nụ, lá, cành, quả mọng) — dựng bằng hình học,
 * không dùng ảnh. Dùng cho cành hoa trang trí và bó hoa trên phong bì.
 */

import { type ReactNode, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { wedding } from "@/wedding.config";

/* ---------------------------------------------------------------- màu */

const ACCENT = new THREE.Color(wedding.theme.accent);

type Tone = { base: THREE.Color; mid: THREE.Color; tip: THREE.Color };

export const PALETTES = {
  /** đỏ rượu theo màu chủ đạo của thiệp */
  wine: {
    base: ACCENT.clone().multiplyScalar(0.32),
    mid: ACCENT.clone(),
    tip: ACCENT.clone().lerp(new THREE.Color("#e9a0a8"), 0.22),
  },
  /** mẫu đơn đỏ sẫm */
  deep: {
    base: new THREE.Color("#22050a"),
    mid: new THREE.Color("#5a0e18"),
    tip: new THREE.Color("#93303c"),
  },
  /** kem ngà */
  cream: {
    base: new THREE.Color("#a88a5c"),
    mid: new THREE.Color("#e6d2ae"),
    tip: new THREE.Color("#fbf2e0"),
  },
  /** trắng */
  white: {
    base: new THREE.Color("#bdb6a4"),
    mid: new THREE.Color("#efebe2"),
    tip: new THREE.Color("#ffffff"),
  },
} satisfies Record<string, Tone>;
export type PaletteName = keyof typeof PALETTES;

const LEAF: Tone = {
  base: new THREE.Color("#3f5233"),
  mid: new THREE.Color("#5f7349"),
  tip: new THREE.Color("#8aa06a"),
};
const SAGE: Tone = {
  base: new THREE.Color("#6f7558"),
  mid: new THREE.Color("#9da183"),
  tip: new THREE.Color("#cfcdb2"),
};

/* ---------------------------------------------------------- hình khối */

type PetalShape = {
  w: number; // bề ngang
  h: number; // chiều dài
  cup: number; // độ khum hai mép vào trong
  bend: number; // độ ngửa ra sau theo chiều dài
  curl: number; // độ cuộn ở chóp
  ruffle: number; // gợn sóng mép
  tone: Tone;
  leaf?: boolean;
};

/** Một cánh hoa / chiếc lá: mặt lưới được uốn cong, tô màu theo đỉnh. Gốc ở (0,0), mọc theo +Y, mặt khum hướng +Z. */
export function makePetal(s: PetalShape) {
  const g = new THREE.PlaneGeometry(1, 1, 10, 16);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) * 2; // -1..1 ngang
    const v = pos.getY(i) + 0.5; // 0..1 dọc
    const width = s.leaf
      ? Math.sin(Math.PI * Math.min(1, v * 1.02)) ** 0.9
      : Math.sin(Math.PI * (0.12 + 0.78 * v)) ** 0.55 *
        (0.35 + 0.65 * Math.min(1, v * 2.2));
    const x = (u * s.w * width) / 2;
    const y = v * s.h;
    let z = s.leaf
      ? s.cup * Math.abs(u) * s.w * 0.5
      : s.cup * u * u * (0.25 + v) * s.w;
    z -= s.bend * v * v * s.h;
    z += s.curl * Math.max(0, v - 0.72) ** 2 * s.h * 6;
    z += s.ruffle * Math.sin(u * 9 + v * 4) * v * v * s.w;
    pos.setXYZ(i, x, y, z);

    const t = Math.min(1, v * 1.15);
    if (t < 0.5) c.copy(s.tone.base).lerp(s.tone.mid, t / 0.5);
    else c.copy(s.tone.mid).lerp(s.tone.tip, (t - 0.5) / 0.5);
    c.lerp(s.tone.tip, Math.abs(u) * 0.18 * v);
    colors.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

/* ---------------------------------------------- tài nguyên (dùng chung) */

const petalCache = new Map<PaletteName, ReturnType<typeof buildPetals>>();
function buildPetals(name: PaletteName) {
  const tone = PALETTES[name];
  const p = (o: Partial<PetalShape>) =>
    makePetal({
      w: 0.62,
      h: 0.62,
      cup: 0.5,
      bend: 0.1,
      curl: 0,
      ruffle: 0.02,
      tone,
      ...o,
    });
  return {
    inner: p({ w: 0.42, h: 0.4, cup: 0.85, bend: -0.05, ruffle: 0.02 }),
    middle: p({
      w: 0.58,
      h: 0.55,
      cup: 0.6,
      bend: 0.08,
      curl: 0.04,
      ruffle: 0.015,
    }),
    outer: p({
      w: 0.72,
      h: 0.68,
      cup: 0.35,
      bend: 0.22,
      curl: 0.12,
      ruffle: 0.025,
    }),
    /** cánh ngoài cùng của mẫu đơn: to, gợn nhiều */
    wide: p({ w: 0.9, h: 0.72, cup: 0.3, bend: 0.28, curl: 0.1, ruffle: 0.06 }),
    bud: p({ w: 0.36, h: 0.42, cup: 1.2, bend: 0, curl: -0.02, ruffle: 0 }),
    mat: new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.55,
      sheen: 0.45,
      sheenRoughness: 0.4,
      sheenColor: tone.tip.clone(),
      clearcoat: 0.12,
    }),
  };
}
export function petals(name: PaletteName) {
  let v = petalCache.get(name);
  if (!v) petalCache.set(name, (v = buildPetals(name)));
  return v;
}

let commonCache: ReturnType<typeof buildCommon> | null = null;
function buildCommon() {
  return {
    sepal: makePetal({
      w: 0.12,
      h: 0.22,
      cup: 0.6,
      bend: 0.25,
      curl: 0,
      ruffle: 0,
      tone: LEAF,
      leaf: true,
    }),
    leaf: makePetal({
      w: 0.42,
      h: 1.1,
      cup: 0.5,
      bend: 0.18,
      curl: 0.03,
      ruffle: 0.015,
      tone: LEAF,
      leaf: true,
    }),
    smallLeaf: makePetal({
      w: 0.16,
      h: 0.34,
      cup: 0.4,
      bend: 0.12,
      curl: 0,
      ruffle: 0,
      tone: SAGE,
      leaf: true,
    }),
    leafMat: new THREE.MeshStandardMaterial({
      vertexColors: true,
      side: THREE.DoubleSide,
      roughness: 0.6,
    }),
    stemMat: new THREE.MeshStandardMaterial({
      color: "#4f4030",
      roughness: 0.8,
    }),
    goldMat: new THREE.MeshStandardMaterial({
      color: new THREE.Color(wedding.theme.gold),
      roughness: 0.35,
      metalness: 0.5,
    }),
    berryMat: new THREE.MeshPhysicalMaterial({
      color: "#4a0d16",
      roughness: 0.25,
      clearcoat: 0.8,
    }),
    stamen: new THREE.SphereGeometry(0.03, 8, 8),
    berry: new THREE.SphereGeometry(0.045, 12, 12),
  };
}
export function common() {
  return (commonCache ??= buildCommon());
}

/* ---------------------------------------------------------- thành phần */

const mergedCache = new Map<
  string,
  THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]
>();

/**
 * Gộp mọi mesh tĩnh bên trong thành một mesh cho mỗi vật liệu: một cành hoa còn vài lệnh vẽ
 * thay vì hơn 100. Muốn chuyển động thì xoay nhóm bên ngoài.
 */
export function Merged({
  children,
  cacheKey,
}: {
  children: ReactNode;
  /** Các cụm giống hệt nhau trong cùng một canvas: chỉ dựng hình một lần rồi dùng chung */
  cacheKey?: string;
}) {
  const [cached] = useState(() => cacheKey && mergedCache.get(cacheKey));
  const out = useRef<THREE.Group>(null!);
  const parts = useRef<THREE.Group>(null!);
  useLayoutEffect(() => {
    const target = out.current;
    if (cached) {
      const meshes = cached.map((m) => new THREE.Mesh(m.geometry, m.material));
      target.add(...meshes);
      return () => void target.remove(...meshes);
    }
    const source = parts.current;
    source.updateWorldMatrix(true, true);
    const toLocal = source.matrixWorld.clone().invert();
    const byMaterial = new Map<THREE.Material, THREE.BufferGeometry[]>();
    source.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const geo = o.geometry
        .clone()
        .applyMatrix4(toLocal.clone().multiply(o.matrixWorld));
      byMaterial.set(o.material, [...(byMaterial.get(o.material) ?? []), geo]);
    });
    const meshes = [...byMaterial].map(([material, geos]) => {
      const mesh = new THREE.Mesh(mergeGeometries(geos), material);
      geos.forEach((g) => g.dispose());
      return mesh;
    });
    target.add(...meshes);
    if (cacheKey) mergedCache.set(cacheKey, meshes);
    return () => {
      target.remove(...meshes);
      if (!cacheKey) meshes.forEach((m) => m.geometry.dispose());
    };
  }, [cached, cacheKey]);
  return (
    <>
      <group ref={out} />
      <group ref={parts} visible={false} matrixWorldAutoUpdate={false}>
        {!cached && children}
      </group>
    </>
  );
}

type Vec3 = [number, number, number];
type Place = { position: Vec3; rotation?: Vec3; scale?: number };

/** Bông hoa nở, mặt hướng +Z. `peony` thêm một tầng cánh to gợn sóng. */
export function Bloom({
  palette = "wine",
  peony = false,
  position,
  rotation,
  scale = 1,
}: Place & { palette?: PaletteName; peony?: boolean }) {
  const p = petals(palette);
  const c = common();
  const layers = [
    ...(peony ? [{ geo: p.wide, n: 8, open: 0.18, off: 0.2 }] : []),
    { geo: p.outer, n: 6, open: 0.35, off: 0 },
    { geo: p.middle, n: 5, open: 0.85, off: 0.4 },
    { geo: p.inner, n: 5, open: 1.25, off: 0.15 },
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
              material={p.mat}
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
            geometry={c.stamen}
            material={c.goldMat}
            position={[
              Math.cos(ang) * r,
              Math.sin(ang) * r,
              0.16 + layers.length * 0.02,
            ]}
          />
        );
      })}
    </group>
  );
}

/** Nụ hoa: 5 cánh khép, đài xanh. Mọc theo +Y. */
export function Bud({
  palette = "wine",
  position,
  rotation,
  scale = 1,
}: Place & { palette?: PaletteName }) {
  const p = petals(palette);
  const c = common();
  return (
    <group position={position} rotation={rotation} scale={scale}>
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} rotation-y={(i / 5) * Math.PI * 2}>
          <group position-z={0.05} rotation-x={-0.22 - (i % 2) * 0.06}>
            <mesh geometry={p.bud} material={p.mat} rotation-y={Math.PI} />
          </group>
        </group>
      ))}
      {[0, 1, 2].map((i) => (
        <group key={`s${i}`} rotation-y={(i / 3) * Math.PI * 2 + 0.5}>
          <mesh
            geometry={c.sepal}
            material={c.leafMat}
            rotation-x={-0.5}
            position-z={0.04}
          />
        </group>
      ))}
    </group>
  );
}

export function Leaf({
  position,
  rotation,
  scale = 1,
  small = false,
}: Place & { small?: boolean }) {
  const c = common();
  return (
    <mesh
      geometry={small ? c.smallLeaf : c.leaf}
      material={c.leafMat}
      position={position}
      rotation={rotation}
      scale={scale}
    />
  );
}

export function Stem({ points, radius }: { points: Vec3[]; radius: number }) {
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
  return <mesh geometry={geo} material={common().stemMat} />;
}

/** Cành quả mọng: cọng mảnh với các chùm quả tròn bóng dọc theo cọng. */
export function BerrySprig({
  points,
  count = 9,
}: {
  points: Vec3[];
  count?: number;
}) {
  const c = common();
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
    [points],
  );
  const berries = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const t = 0.25 + (i / count) * 0.75;
        const p = curve.getPoint(t);
        const side = i % 2 ? 1 : -1;
        return new THREE.Vector3(
          p.x + side * 0.06,
          p.y + 0.02,
          p.z + (i % 3) * 0.02,
        );
      }),
    [curve, count],
  );
  return (
    <group>
      <Stem points={points} radius={0.009} />
      {berries.map((b, i) => (
        <mesh
          key={i}
          geometry={c.berry}
          material={c.berryMat}
          position={b}
          scale={0.8 + (i % 3) * 0.15}
        />
      ))}
    </group>
  );
}

/** Cành lá nhỏ dạng nhánh (giống bạch đàn/lúa mạch) */
export function LeafSprig({
  points,
  count = 7,
}: {
  points: Vec3[];
  count?: number;
}) {
  const curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))),
    [points],
  );
  const leaves = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const t = 0.2 + (i / count) * 0.8;
        const p = curve.getPoint(t);
        const tan = curve.getTangent(t);
        const ang = Math.atan2(tan.y, tan.x) - Math.PI / 2;
        const side = i % 2 ? 1 : -1;
        return { p, rot: [0.3, 0, ang + side * 0.7] as Vec3 };
      }),
    [curve, count],
  );
  return (
    <group>
      <Stem points={points} radius={0.01} />
      {leaves.map((l, i) => (
        <Leaf key={i} small position={[l.p.x, l.p.y, l.p.z]} rotation={l.rot} />
      ))}
    </group>
  );
}
