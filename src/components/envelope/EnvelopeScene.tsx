"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { wedding } from "@/wedding.config";
import { formatDateDots } from "@/lib/date";

// Kích thước phong bì (đơn vị three.js)
const W = 3.2;
const H = 2.1;
const FLAP_DEPTH = H * 0.6;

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

type Props = {
  open: boolean;
  onReady?: () => void;
  onOpened: () => void;
  /** Hạ phong bì xuống nửa dưới để chừa chỗ cho ảnh cô dâu chú rể */
  lowered?: boolean;
};

export default function EnvelopeScene({ open, onReady, onOpened, lowered = false }: Props) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 35, position: [0, 0, 9], near: 0.1, far: 50 }}
      gl={{ antialias: true, alpha: true }}
      flat
      onCreated={onReady}
      // Mờ dần ở đáy để phong bì chìm xuống không bị mép canvas cắt ngang
      style={{ maskImage: "linear-gradient(to bottom, #000 88%, transparent)" }}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[-3, 4, 6]} intensity={1.3} />
      <directionalLight position={[4, -2, 3]} intensity={0.4} color="#ffe2c8" />
      <FitCamera lowered={lowered} />
      <Envelope open={open} onOpened={onOpened} lowered={lowered} />
      <Petals />
    </Canvas>
  );
}

/** Đặt khoảng cách camera sao cho phong bì vừa màn hình (kể cả điện thoại dọc). */
function FitCamera({ lowered }: { lowered: boolean }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const tan = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const aspect = size.width / size.height;
    // Có ảnh phía trên → thu nhỏ phong bì một chút trên màn hình dọc
    const byWidth = (W * (lowered ? 1.5 : 1.25)) / (2 * tan * aspect);
    const byHeight = (H * (lowered ? 2.7 : 2.2)) / (2 * tan);
    // eslint-disable-next-line react-hooks/immutability -- camera three.js được thiết kế để thay đổi trực tiếp
    cam.position.z = Math.max(byWidth, byHeight);
    cam.updateProjectionMatrix();
  }, [camera, size, lowered]);
  return null;
}

/* ---------------------------- Textures ---------------------------- */

function cssFont(variable: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

/** Giấy có vân nhiễu nhẹ */
function usePaperTexture(base: string) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 256);
    const rand = seeded(base.length * 97);
    const img = ctx.getImageData(0, 0, 256, 256);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (rand() - 0.5) * 14;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n;
    }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2, 2);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [base]);
}

/** Bóng đổ dạng gradient tròn mờ */
function useShadowTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(128, 128, 30, 128, 128, 128);
    g.addColorStop(0, "rgba(90,60,30,0.35)");
    g.addColorStop(0.6, "rgba(90,60,30,0.14)");
    g.addColorStop(1, "rgba(90,60,30,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

/** Tấm thiệp bên trong — vẽ chữ bằng canvas sau khi web font đã tải xong */
function useCardTexture(w: number, h: number) {
  const texture = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1400;
    c.height = Math.round((1400 * h) / w);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [w, h]);

  useEffect(() => {
    let cancelled = false;
    const c = texture.image as HTMLCanvasElement;
    const script = cssFont("--nf-script", "cursive");
    const serif = cssFont("--nf-serif", "Georgia, serif");
    const sans = cssFont("--nf-sans", "sans-serif");
    const names = `${wedding.groom.name} & ${wedding.bride.name}`;

    const draw = () => {
      if (cancelled) return;
      const ctx = c.getContext("2d")!;
      const { width: cw, height: ch } = c;
      ctx.fillStyle = "#fffdf8";
      ctx.fillRect(0, 0, cw, ch);
      // viền vàng đôi
      ctx.strokeStyle = wedding.theme.gold;
      ctx.lineWidth = 4;
      ctx.strokeRect(40, 40, cw - 80, ch - 80);
      ctx.lineWidth = 1.5;
      ctx.strokeRect(58, 58, cw - 116, ch - 116);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = wedding.theme.gold;
      ctx.font = `400 34px ${sans}`;
      ctx.fillText("TRÂN TRỌNG KÍNH MỜI", cw / 2, ch * 0.2);

      ctx.fillStyle = wedding.theme.accent;
      // Tự thu nhỏ chữ cho vừa thiệp khi tên dài
      let size = 150;
      ctx.font = `${size}px ${script}`;
      const maxW = cw - 200;
      const measured = ctx.measureText(names).width;
      if (measured > maxW) {
        size = Math.floor((size * maxW) / measured);
        ctx.font = `${size}px ${script}`;
      }
      ctx.fillText(names, cw / 2, ch * 0.45);

      ctx.fillStyle = wedding.theme.ink;
      ctx.font = `500 64px ${serif}`;
      ctx.fillText(formatDateDots(wedding.date), cw / 2, ch * 0.68);

      ctx.fillStyle = wedding.theme.gold;
      ctx.font = `italic 400 40px ${serif}`;
      ctx.fillText(wedding.lunarDate, cw / 2, ch * 0.8);
      // eslint-disable-next-line react-hooks/immutability -- texture three.js cần đánh dấu cập nhật
      texture.needsUpdate = true;
    };

    draw();
    const fam = (v: string) => v.split(",")[0];
    Promise.all([
      document.fonts.load(`150px ${fam(script)}`, names),
      document.fonts.load(`500 64px ${fam(serif)}`),
      document.fonts.load(`400 34px ${fam(sans)}`, "TRÂN TRỌNG KÍNH MỜI"),
    ])
      .catch(() => undefined)
      .then(() => document.fonts.ready)
      .then(draw);
    return () => {
      cancelled = true;
    };
  }, [texture]);

  return texture;
}

/** Mặt con dấu sáp với chữ cái đầu tên */
function useSealTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(220, 200, 40, 256, 256, 256);
    g.addColorStop(0, "#b8434f");
    g.addColorStop(1, "#6e1f28");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = "rgba(255,220,200,0.45)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(256, 256, 200, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,230,215,0.92)";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `150px ${cssFont("--nf-script", "cursive")}`;
    ctx.fillText(`${wedding.groom.initial}${wedding.bride.initial}`, 256, 270);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    // nắp trụ có UV xoay 90° so với mặt nhìn → xoay lại cho chữ đứng thẳng
    t.center.set(0.5, 0.5);
    t.rotation = Math.PI / 2;
    return t;
  }, []);
}

/* ---------------------------- Envelope ---------------------------- */

function Envelope({ open, onOpened, lowered }: Props) {
  const baseY = lowered ? -H * 0.58 : 0;
  const root = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const flap = useRef<THREE.Group>(null!);
  const seal = useRef<THREE.Mesh>(null!);
  const card = useRef<THREE.Mesh>(null!);
  const opening = useRef(false);

  const paper = usePaperTexture("#f6ecdd");
  const flapPaper = usePaperTexture("#efe1cb");
  const inner = usePaperTexture("#c9ab84");
  const shadow = useShadowTexture();
  const cardW = W * 0.9;
  const cardH = H * 0.86;
  const cardTex = useCardTexture(cardW, cardH);
  const sealTex = useSealTexture();

  // Mặt trước (túi) hình chữ V
  const pocketGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-W / 2, -H / 2);
    s.lineTo(W / 2, -H / 2);
    s.lineTo(W / 2, H / 2);
    s.lineTo(0, -H * 0.04);
    s.lineTo(-W / 2, H / 2);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  const pocketEdges = useMemo(() => new THREE.EdgesGeometry(pocketGeo), [pocketGeo]);

  // Nắp tam giác, bản lề ở mép trên
  const flapGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-W / 2, 0);
    s.lineTo(W / 2, 0);
    s.lineTo(0.12, -FLAP_DEPTH + 0.06);
    s.quadraticCurveTo(0, -FLAP_DEPTH - 0.02, -0.12, -FLAP_DEPTH + 0.06);
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  const flapEdges = useMemo(() => new THREE.EdgesGeometry(flapGeo), [flapGeo]);

  // Lơ lửng nhẹ khi chờ mở
  useFrame(({ clock }) => {
    if (opening.current) return;
    const t = clock.getElapsedTime();
    root.current.position.y = baseY + Math.sin(t * 1.2) * 0.06;
    root.current.rotation.x = Math.sin(t * 0.8) * 0.05;
    root.current.rotation.y = Math.sin(t * 0.6) * 0.08;
    seal.current.scale.setScalar(1 + Math.sin(t * 3) * 0.03);
  });

  useEffect(() => {
    if (!open || opening.current) return;
    opening.current = true;
    // Máy bật "giảm chuyển động": chỉ mờ dần sang thiệp, không tua nhanh cảnh mở (trông rất giật)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      onOpened();
      return;
    }

    const tl = gsap.timeline({ onComplete: onOpened, defaults: { ease: "power2.inOut" } });
    tl.to(root.current.position, { y: 0, duration: 0.4 }, 0)
      .to(root.current.rotation, { x: 0, y: 0, duration: 0.4 }, 0)
      // Vỡ dấu sáp
      .to(seal.current.scale, { x: 1.25, y: 1.25, z: 1.25, duration: 0.18, ease: "power1.out" }, 0.1)
      .to(seal.current.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.3, ease: "back.in(2)" }, ">")
      // Mở nắp: lật lên phía trước rồi ra sau thân phong bì
      .to(flap.current.rotation, { x: -Math.PI, duration: 1.0 }, 0.45)
      .to(flap.current.position, { z: -0.012, duration: 0.01 }, 0.95)
      // Thiệp trượt lên
      .to(card.current.position, { y: H * 0.78, duration: 1.0, ease: "power2.out" }, 1.35)
      // Phong bì chìm xuống, thiệp tiến ra trước
      .to(body.current.position, { y: -5.8, duration: 1.1, ease: "power2.in" }, 2.35)
      .to(flap.current.position, { y: H / 2 - 5.8, duration: 1.1, ease: "power2.in" }, 2.35)
      .to(card.current.position, { y: 0, z: 1.2, duration: 1.1 }, 2.45)
      .to(card.current.rotation, { z: 0, duration: 1.1 }, 2.45)
      .to({}, { duration: 0.6 });

    return () => {
      tl.kill();
    };
  }, [open, onOpened]);

  return (
    <group ref={root}>
      <group ref={body}>
        {/* bóng đổ mềm */}
        <mesh position={[0.08, -0.12, -0.05]}>
          <planeGeometry args={[W * 1.45, H * 1.55]} />
          <meshBasicMaterial map={shadow} transparent depthWrite={false} />
        </mesh>
        {/* mặt sau (lòng phong bì) */}
        <mesh position={[0, 0, 0]}>
          <planeGeometry args={[W, H]} />
          <meshStandardMaterial map={inner} roughness={0.95} side={THREE.DoubleSide} />
        </mesh>
        {/* túi trước */}
        <mesh geometry={pocketGeo} position={[0, 0, 0.024]}>
          <meshStandardMaterial map={paper} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        <lineSegments geometry={pocketEdges} position={[0, 0, 0.026]}>
          <lineBasicMaterial color="#c4a57c" />
        </lineSegments>
      </group>

      {/* tấm thiệp */}
      <mesh ref={card} position={[0, -0.04, 0.012]} rotation={[0, 0, 0]}>
        <planeGeometry args={[cardW, cardH]} />
        <meshStandardMaterial map={cardTex} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* nắp */}
      <group ref={flap} position={[0, H / 2, 0.034]}>
        <mesh geometry={flapGeo}>
          <meshStandardMaterial map={flapPaper} roughness={0.9} side={THREE.DoubleSide} />
        </mesh>
        <lineSegments geometry={flapEdges} position={[0, 0, 0.002]}>
          <lineBasicMaterial color="#b9976b" />
        </lineSegments>
      </group>

      {/* dấu sáp */}
      <mesh
        ref={seal}
        position={[0, H / 2 - FLAP_DEPTH + 0.02, 0.07]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <cylinderGeometry args={[0.34, 0.36, 0.06, 48]} />
        <meshStandardMaterial attach="material-0" color="#7a2530" roughness={0.45} />
        <meshStandardMaterial attach="material-1" map={sealTex} roughness={0.4} metalness={0.05} />
        <meshStandardMaterial attach="material-2" color="#7a2530" roughness={0.45} />
      </mesh>
    </group>
  );
}

/* ---------------------------- Petals ---------------------------- */

function Petals({ count = 70 }: { count?: number }) {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const data = useMemo(() => {
    const rand = seeded(count);
    return Array.from({ length: count }, () => ({
        x: (rand() - 0.5) * 12,
        y: rand() * 10 - 5,
        z: -2 - rand() * 4,
        speed: 0.25 + rand() * 0.45,
        sway: rand() * Math.PI * 2,
        rot: new THREE.Euler(rand() * 6, rand() * 6, rand() * 6),
        spin: 0.4 + rand() * 1.2,
        scale: 0.06 + rand() * 0.07,
    }));
  }, [count],
  );

  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -1);
    s.bezierCurveTo(0.9, -0.6, 0.8, 0.7, 0, 1);
    s.bezierCurveTo(-0.8, 0.7, -0.9, -0.6, 0, -1);
    return new THREE.ShapeGeometry(s, 8);
  }, []);

  useEffect(() => {
    const colors = ["#f4c7cf", "#efb2bd", "#fde6ea", "#e9a3ad", "#fff4f0"];
    const color = new THREE.Color();
    for (let i = 0; i < count; i++) {
      mesh.current.setColorAt(i, color.set(colors[i % colors.length]));
    }
    mesh.current.instanceColor!.needsUpdate = true;
  }, [count]);

  useFrame((_, dt) => {
    const t = performance.now() / 1000;
    data.forEach((p, i) => {
      p.y -= p.speed * dt;
      if (p.y < -5) p.y = 5;
      p.rot.x += p.spin * dt;
      p.rot.y += p.spin * 0.7 * dt;
      dummy.position.set(p.x + Math.sin(t * 0.8 + p.sway) * 0.4, p.y, p.z);
      dummy.rotation.copy(p.rot);
      dummy.scale.setScalar(p.scale);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[geo, undefined, count]}>
      <meshStandardMaterial side={THREE.DoubleSide} roughness={0.7} transparent opacity={0.9} />
    </instancedMesh>
  );
}
