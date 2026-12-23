"use client";

/**
 * Phần đầu thiệp (sau khi mở): phong bì đỏ rượu đã mở nắp (lót ren), ảnh cưới kiểu polaroid cắm nghiêng,
 * bó hoa mẫu đơn 3D bên trái và dấu sáp vàng hình trái tim.
 */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { memo, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { wedding } from "@/wedding.config";
import {
  Bloom,
  BerrySprig,
  Bud,
  Leaf,
  LeafSprig,
  Merged,
  Stem,
} from "../florals3d/parts";

// Kích thước phong bì (đơn vị three.js)
const W = 3.2;
const H = 2.25;
const TOP = H / 2;
const V_Y = TOP - H * 0.49; // đỉnh chữ V của túi trước (chỗ dấu sáp)
const FLAP = 1.5; // chiều cao nắp mở phía sau
const POCKET_Z = 0.22;

// Khung bao toàn cảnh (để căn camera): từ đáy phong bì tới ngọn cành quả mọng
const BOUNDS = { w: 3.9, h: 4.25, cy: 0.92 };

const BURGUNDY = "#6e1a26";
const BURGUNDY_LIGHT = "#7a2230";
const BURGUNDY_DARK = "#4c0f19";

/** PRNG có seed — kết quả ổn định giữa các lần render */
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** `paused`: ngừng vẽ khi phong bì đã cuộn khỏi màn hình */
export default function PhotoEnvelopeScene({ paused }: { paused: boolean }) {
  return (
    <Canvas
      frameloop={paused ? "never" : "always"}
      resize={{ scroll: false }}
      dpr={[1, 2]}
      camera={{ fov: 32, position: [0, 0, 10], near: 0.1, far: 60 }}
      gl={{ antialias: true, alpha: true }}
      flat
    >
      <hemisphereLight args={["#fff6ec", "#6b5040", 1.2]} />
      <directionalLight
        position={[-2.5, 4, 6]}
        intensity={2.0}
        color="#fff3e2"
      />
      <directionalLight position={[4, -1, 3]} intensity={0.5} color="#ffe0d0" />
      <FitCamera />
      <Envelope />
      <Precompile />
    </Canvas>
  );
}

/** Biên dịch shader không chặn trang rồi vẽ sẵn một khung hình (cảnh được dựng lúc còn bị màn phong bì che) */
function Precompile() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    let alive = true;
    void gl.compileAsync(scene, camera).then(() => {
      if (alive) gl.render(scene, camera);
    });
    return () => {
      alive = false;
    };
  }, [gl, scene, camera]);
  return null;
}

/** Lùi camera sao cho cả phong bì + bó hoa vừa màn hình (kể cả điện thoại dọc). */
function FitCamera() {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const aspect = size.width / size.height;
    const byWidth = (BOUNDS.w * 1.08) / (2 * tan * aspect);
    const byHeight = (BOUNDS.h * 1.06) / (2 * tan);
    // eslint-disable-next-line react-hooks/immutability -- camera three.js được thiết kế để thay đổi trực tiếp
    cam.position.z = Math.max(byWidth, byHeight);
    cam.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

/* ---------------------------- Textures ---------------------------- */

function canvasTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Giấy mỹ thuật có vân nhiễu nhẹ */
function usePaperTexture(base: string) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    const rand = seeded(base.length * 97 + base.charCodeAt(2));
    const img = ctx.getImageData(0, 0, 256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (rand() - 0.5) * 12;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
    const t = canvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    return t;
  }, [base]);
}

/** Lớp lót ren: hoa văn hoa hồng nhỏ và chấm li ti trên nền đỏ rượu sẫm */
function useLaceTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = BURGUNDY_DARK;
    ctx.fillRect(0, 0, 256, 256);
    const motif = (x: number, y: number, r: number) => {
      ctx.strokeStyle = "rgba(190,90,100,0.55)";
      ctx.lineWidth = 1.4;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(
          x + Math.cos(a) * r * 0.55,
          y + Math.sin(a) * r * 0.55,
          r * 0.42,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(205,110,118,0.7)";
      ctx.beginPath();
      ctx.arc(x, y, r * 0.22, 0, Math.PI * 2);
      ctx.fill();
    };
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        const x = col * 64 + (row % 2 ? 32 : 0);
        const y = row * 64;
        motif(x, y, 16);
        ctx.fillStyle = "rgba(190,90,100,0.5)";
        for (let d = 0; d < 4; d++) {
          ctx.beginPath();
          ctx.arc(x + 32, y + 8 + d * 12, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    const t = canvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(3, 3);
    return t;
  }, []);
}

/** Bóng đổ dạng gradient tròn mờ */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 30, 128, 128, 128);
    g.addColorStop(0, "rgba(60,25,20,0.32)");
    g.addColorStop(0.6, "rgba(60,25,20,0.12)");
    g.addColorStop(1, "rgba(60,25,20,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    return canvasTexture(c);
  }, []);
}

/** "center 30%" → [0.5, 0.3] */
function parseFocus(focus: string | undefined): [number, number] {
  const kw: Record<string, number> = {
    left: 0,
    top: 0,
    center: 0.5,
    right: 1,
    bottom: 1,
  };
  const parts = (focus ?? "center").trim().split(/\s+/);
  const val = (s: string | undefined) =>
    s === undefined ? 0.5 : s in kw ? kw[s] : parseFloat(s) / 100 || 0.5;
  return [val(parts[0]), val(parts[1] ?? parts[0])];
}

const PHOTO_W = 2.0;
const PHOTO_H = 2.9;

/** Ảnh polaroid: viền trắng, ảnh cô dâu chú rể cắt vừa khung theo điểm lấy nét trong config */
function usePolaroidTexture() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 800;
    c.height = Math.round((800 * PHOTO_H) / PHOTO_W);
    return canvasTexture(c);
  }, []);

  useEffect(() => {
    const c = texture.image as HTMLCanvasElement;
    const ctx = c.getContext("2d")!;
    const pad = 34;
    const bottom = 150;
    const box = {
      x: pad,
      y: pad,
      w: c.width - pad * 2,
      h: c.height - pad - bottom,
    };
    ctx.fillStyle = "#fdfcf9";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#e8e2d8";
    ctx.fillRect(box.x, box.y, box.w, box.h);
    // eslint-disable-next-line react-hooks/immutability -- texture three.js cần đánh dấu cập nhật
    texture.needsUpdate = true;

    const src = wedding.cover.src;
    if (!src) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const iw = img.naturalWidth || 1200;
      const ih = img.naturalHeight || 1600;
      const s = Math.max(box.w / iw, box.h / ih);
      const [fx, fy] = parseFocus(wedding.cover.focus);
      const dw = iw * s;
      const dh = ih * s;
      ctx.save();
      ctx.beginPath();
      ctx.rect(box.x, box.y, box.w, box.h);
      ctx.clip();
      ctx.drawImage(
        img,
        box.x + (box.w - dw) * fx,
        box.y + (box.h - dh) * fy,
        dw,
        dh,
      );
      ctx.restore();
      // bóng trong nhẹ ở mép ảnh
      ctx.strokeStyle = "rgba(0,0,0,0.08)";
      ctx.lineWidth = 2;
      ctx.strokeRect(box.x, box.y, box.w, box.h);
      texture.needsUpdate = true;
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [texture]);

  return texture;
}

/* ---------------------------- Hình khối ---------------------------- */

/** Mép răng cưa (ren) dọc theo đường gấp khúc */
function scallopShape(pts: THREE.Vector2[], bumps: number, depth: number) {
  const s = new THREE.Shape();
  s.moveTo(pts[0].x, pts[0].y);
  for (let e = 0; e < pts.length - 1; e++) {
    const a = pts[e];
    const b = pts[e + 1];
    const dir = b.clone().sub(a);
    const normal = new THREE.Vector2(-dir.y, dir.x)
      .normalize()
      .multiplyScalar(depth);
    for (let i = 0; i < bumps; i++) {
      const p0 = a.clone().lerp(b, i / bumps);
      const p1 = a.clone().lerp(b, (i + 1) / bumps);
      const mid = p0.clone().lerp(p1, 0.5).add(normal);
      s.quadraticCurveTo(mid.x, mid.y, p1.x, p1.y);
    }
  }
  s.closePath();
  return new THREE.ShapeGeometry(s, 4);
}

/** UV theo toạ độ thế giới (để vân giấy/ren không bị kéo giãn) */
function worldUV(g: THREE.BufferGeometry, scale = 1 / W) {
  const pos = g.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) * scale + 0.5;
    uv[i * 2 + 1] = pos.getY(i) * scale + 0.5;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

function shapeGeo(pts: [number, number][]) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  return worldUV(new THREE.ShapeGeometry(s));
}

/** Trái tim vẽ tay (bezier), tâm ở gốc, cao ~1 */
function heartShape(scale: number) {
  const s = new THREE.Shape();
  const p = (x: number, y: number) => [x * scale, y * scale] as const;
  s.moveTo(...p(0, -0.5));
  s.bezierCurveTo(...p(-0.12, -0.32), ...p(-0.55, -0.1), ...p(-0.52, 0.18));
  s.bezierCurveTo(...p(-0.5, 0.45), ...p(-0.12, 0.5), ...p(0, 0.25));
  s.bezierCurveTo(...p(0.12, 0.5), ...p(0.5, 0.45), ...p(0.52, 0.18));
  s.bezierCurveTo(...p(0.55, -0.1), ...p(0.12, -0.32), ...p(0, -0.5));
  return s;
}

/** Dấu sáp vàng: mép loang không đều, vòng nổi và trái tim dập nổi ở giữa */
function WaxSeal({ sealRef }: { sealRef: React.RefObject<THREE.Group> }) {
  const geos = useMemo(() => {
    const rand = seeded(7);
    const blob = new THREE.Shape();
    const N = 64;
    const ph = [rand() * 6, rand() * 6];
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * Math.PI * 2;
      const r =
        0.29 *
        (1 + 0.05 * Math.sin(7 * a + ph[0]) + 0.03 * Math.sin(13 * a + ph[1]));
      if (i === 0) blob.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else blob.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    const base = new THREE.ExtrudeGeometry(blob, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 5,
      curveSegments: 4,
    });
    const heart = heartShape(0.24);
    heart.holes.push(new THREE.Path(heartShape(0.17).getPoints(24).reverse()));
    const heartGeo = new THREE.ExtrudeGeometry(heart, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.008,
      bevelSegments: 3,
      curveSegments: 16,
    });
    const ring = new THREE.TorusGeometry(0.205, 0.012, 8, 64);
    return { base, heartGeo, ring };
  }, []);
  const gold = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#cfa552",
        roughness: 0.38,
        metalness: 0.45,
        clearcoat: 0.5,
        clearcoatRoughness: 0.3,
        emissive: "#3b2606",
        emissiveIntensity: 0.35,
      }),
    [],
  );
  return (
    <group ref={sealRef} position={[0, V_Y - 0.02, POCKET_Z + 0.03]}>
      <mesh geometry={geos.base} material={gold} />
      <mesh geometry={geos.ring} material={gold} position-z={0.075} />
      <mesh
        geometry={geos.heartGeo}
        material={gold}
        position={[0, 0.01, 0.065]}
        rotation-z={0.08}
      />
    </group>
  );
}

/** Bó hoa mẫu đơn đỏ sẫm, hoa kem, hoa trắng nhỏ, cành quả mọng và cành lá — cắm phía trái phong bì */
function Bouquet() {
  const g = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!g.current) return;
    const t = clock.elapsedTime;
    g.current.rotation.z = Math.sin(t * 0.6) * 0.02;
    g.current.rotation.y = Math.sin(t * 0.4) * 0.06;
  });
  const root: [number, number, number] = [-0.55, -0.7, 0.12];
  return (
    <group ref={g} position={root}>
      <group position={[-root[0], -root[1], -root[2]]}>
        <Merged>
          {/* cọng chụm về đáy túi */}
          <Stem
            radius={0.02}
            points={[
              [-0.55, -0.7, 0.1],
              [-0.9, 0.3, 0.12],
              [-1.2, 1.45, 0.1],
            ]}
          />
          <Stem
            radius={0.018}
            points={[
              [-0.55, -0.7, 0.1],
              [-0.6, 0.2, 0.15],
              [-0.72, 0.78, 0.18],
            ]}
          />

          {/* cành quả mọng vươn cao */}
          <BerrySprig
            points={[
              [-1.0, 0.9, 0.05],
              [-1.1, 1.8, 0.02],
              [-1.2, 2.45, 0],
              [-1.24, 2.88, 0],
            ]}
            count={10}
          />
          <BerrySprig
            points={[
              [-0.85, 1.0, 0.04],
              [-0.86, 1.8, 0.02],
              [-0.9, 2.3, 0],
              [-0.93, 2.62, 0],
            ]}
            count={8}
          />
          <BerrySprig
            points={[
              [-1.05, 1.2, 0.05],
              [-1.3, 1.9, 0.02],
              [-1.42, 2.25, 0],
            ]}
            count={6}
          />

          {/* cành lá xám xanh xoè trái */}
          <LeafSprig
            points={[
              [-1.0, 1.0, 0.05],
              [-1.3, 1.6, 0.04],
              [-1.55, 2.05, 0.02],
            ]}
            count={8}
          />
          <LeafSprig
            points={[
              [-1.05, 0.95, 0.08],
              [-1.4, 1.35, 0.06],
              [-1.72, 1.65, 0.04],
            ]}
            count={7}
          />
          <LeafSprig
            points={[
              [-0.6, 1.0, 0.05],
              [-0.5, 1.55, 0.04],
              [-0.42, 1.95, 0.02],
            ]}
            count={6}
          />

          {/* lá xanh đệm dưới hoa */}
          <Leaf
            position={[-1.45, 1.15, 0.05]}
            rotation={[0.3, 0.2, 1.9]}
            scale={0.7}
          />
          <Leaf
            position={[-0.4, 0.95, 0.06]}
            rotation={[0.3, -0.3, -1.2]}
            scale={0.6}
          />
          <Leaf
            position={[-1.25, 0.55, 0.1]}
            rotation={[0.4, 0.2, 2.5]}
            scale={0.6}
          />
          <Leaf
            position={[-0.35, 0.4, 0.12]}
            rotation={[0.4, -0.2, -2.2]}
            scale={0.55}
          />

          {/* hoa */}
          <Bloom
            palette="deep"
            peony
            position={[-1.22, 1.5, 0.22]}
            rotation={[0.1, 0.2, 0.3]}
            scale={0.78}
          />
          <Bloom
            palette="cream"
            peony
            position={[-0.66, 1.38, 0.18]}
            rotation={[0.15, -0.25, -0.2]}
            scale={0.52}
          />
          <Bloom
            palette="deep"
            peony
            position={[-0.74, 0.76, 0.34]}
            rotation={[-0.1, -0.1, 0.6]}
            scale={0.74}
          />
          <Bloom
            palette="white"
            position={[-1.22, 0.88, 0.3]}
            rotation={[0.2, 0.3, 0.1]}
            scale={0.34}
          />
          <Bloom
            palette="white"
            position={[-0.38, 0.3, 0.36]}
            rotation={[0.1, -0.3, 0.4]}
            scale={0.28}
          />
          <Bloom
            palette="cream"
            position={[-1.45, 0.62, 0.24]}
            rotation={[0.3, 0.4, -0.3]}
            scale={0.26}
          />

          {/* nụ kem */}
          <Bud
            palette="cream"
            position={[-0.5, 1.85, 0.08]}
            rotation={[0.1, 0, -0.3]}
            scale={0.55}
          />
          <Bud
            palette="cream"
            position={[-1.55, 1.95, 0.05]}
            rotation={[0.1, 0, 0.5]}
            scale={0.5}
          />
          <Bud
            palette="deep"
            position={[-0.25, 0.75, 0.25]}
            rotation={[0.2, 0, -0.9]}
            scale={0.45}
          />
        </Merged>
      </group>
    </group>
  );
}

/* ---------------------------- Envelope ---------------------------- */

// memo: đổi `paused` không dựng lại cả bó hoa (gây khựng khi cuộn)
const Envelope = memo(function Envelope() {
  const root = useRef<THREE.Group>(null!);
  const photo = useRef<THREE.Group>(null!);
  const seal = useRef<THREE.Group>(null!);

  const paper = usePaperTexture(BURGUNDY);
  const paperLight = usePaperTexture(BURGUNDY_LIGHT);
  const lace = useLaceTexture();
  const shadow = useShadowTexture();
  const polaroid = usePolaroidTexture();

  const geo = useMemo(() => {
    const L = -W / 2;
    const R = W / 2;
    const B = -H / 2;
    // túi trước: cạnh trên hình chữ V
    const pocket = shapeGeo([
      [L, B],
      [R, B],
      [R, TOP - 0.02],
      [0, V_Y],
      [L, TOP - 0.02],
    ]);
    // vạt dưới (tam giác lên tới dấu sáp) sáng hơn một chút → thấy nếp gấp
    const bottomFlap = shapeGeo([
      [L, B],
      [R, B],
      [0.06, V_Y + 0.01],
      [-0.06, V_Y + 0.01],
    ]);
    // nắp mở ngửa lên phía sau, lót ren mép răng cưa
    const flapOuter = shapeGeo([
      [L, TOP],
      [R, TOP],
      [0, TOP + FLAP],
    ]);
    const linerPts = [
      new THREE.Vector2(L + 0.12, TOP),
      new THREE.Vector2(0, TOP + FLAP - 0.13),
      new THREE.Vector2(R - 0.12, TOP),
    ];
    const flapLiner = worldUV(scallopShape(linerPts, 11, 0.045));
    // nếp gấp
    const fold = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(L, B, 0),
      new THREE.Vector3(-0.06, V_Y + 0.01, 0),
      new THREE.Vector3(R, B, 0),
      new THREE.Vector3(0.06, V_Y + 0.01, 0),
      new THREE.Vector3(L, TOP - 0.02, 0),
      new THREE.Vector3(0, V_Y, 0),
      new THREE.Vector3(R, TOP - 0.02, 0),
      new THREE.Vector3(0, V_Y, 0),
    ]);
    return { pocket, bottomFlap, flapOuter, flapLiner, fold };
  }, []);

  // Lơ lửng nhẹ khi chờ mở
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    root.current.position.y = -BOUNDS.cy + Math.sin(t * 1.1) * 0.04;
    root.current.rotation.x = Math.sin(t * 0.7) * 0.04;
    root.current.rotation.y = Math.sin(t * 0.5) * 0.07;
    photo.current.position.y = 1.35 + Math.sin(t * 1.3) * 0.015;
  });

  return (
    <group ref={root} position={[0, -BOUNDS.cy, 0]}>
      {/* bóng đổ mềm */}
      <mesh position={[0.06, -0.15, -0.1]}>
        <planeGeometry args={[W * 1.5, H * 1.7]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} />
      </mesh>

      {/* nắp mở phía sau + lót ren */}
      <mesh geometry={geo.flapOuter} position-z={-0.03}>
        <meshStandardMaterial
          map={paper}
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geo.flapLiner} position-z={-0.02}>
        <meshStandardMaterial
          map={lace}
          roughness={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* lòng phong bì (lót ren) */}
      <mesh position-z={0}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial
          map={lace}
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* ảnh polaroid cắm nghiêng */}
      <group ref={photo} position={[0.72, 1.35, 0.06]} rotation-z={-0.2}>
        <mesh position={[0.05, -0.06, -0.01]}>
          <planeGeometry args={[PHOTO_W * 1.06, PHOTO_H * 1.03]} />
          <meshBasicMaterial
            map={shadow}
            transparent
            depthWrite={false}
            opacity={0.9}
          />
        </mesh>
        <mesh>
          <boxGeometry args={[PHOTO_W, PHOTO_H, 0.012]} />
          <meshStandardMaterial attach="material-0" color="#f4f1ea" />
          <meshStandardMaterial attach="material-1" color="#f4f1ea" />
          <meshStandardMaterial attach="material-2" color="#f4f1ea" />
          <meshStandardMaterial attach="material-3" color="#f4f1ea" />
          <meshBasicMaterial attach="material-4" map={polaroid} />
          <meshStandardMaterial attach="material-5" color="#f1ede4" />
        </mesh>
      </group>

      <Bouquet />

      {/* túi trước */}
      <mesh geometry={geo.pocket} position-z={POCKET_Z}>
        <meshStandardMaterial
          map={paper}
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geo.bottomFlap} position-z={POCKET_Z + 0.004}>
        <meshStandardMaterial
          map={paperLight}
          roughness={0.85}
          side={THREE.DoubleSide}
        />
      </mesh>
      <lineSegments geometry={geo.fold} position-z={POCKET_Z + 0.008}>
        <lineBasicMaterial color="#3f0a13" transparent opacity={0.55} />
      </lineSegments>

      <WaxSeal sealRef={seal} />
    </group>
  );
});
