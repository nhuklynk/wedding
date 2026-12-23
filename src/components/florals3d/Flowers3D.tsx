"use client";

/**
 * Hoa 3D trang trí: cả trang dùng MỘT canvas WebGL (<FloralCanvas />), mỗi cành hoa là một <View>
 * gắn vào ô div trên trang — nhẹ hơn nhiều so với mỗi cành một canvas.
 */

import { type RefObject, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import { Bloom, Bud, Leaf, Merged, Stem } from "./parts";

/** Cành hoa đi từ góc trên-trái chéo xuống. Lật bằng scale âm cho các góc khác. */
function Spray({
  flipX,
  flipY,
  seed,
}: {
  flipX: boolean;
  flipY: boolean;
  seed: number;
}) {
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
          <Merged cacheKey="spray">
            <Stem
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
              radius={0.018}
              points={[
                [-0.45, 0.45, 0.05],
                [-0.55, -0.1, 0.1],
                [-0.5, -0.65, 0.2],
              ]}
            />
            <Stem
              radius={0.018}
              points={[
                [0.4, -0.25, 0],
                [0.75, 0.05, 0.05],
                [1.05, 0.2, 0.1],
              ]}
            />

            <Leaf
              position={[-1.35, 1.3, -0.05]}
              rotation={[0.3, 0.2, -2.1]}
              scale={1.15}
            />
            <Leaf position={[-1.05, 1.0, 0]} rotation={[0.4, -0.3, 0.35]} />
            <Leaf
              position={[-0.1, 0.1, 0]}
              rotation={[0.5, 0.3, -2.4]}
              scale={0.95}
            />
            <Leaf
              position={[0.75, -0.55, -0.05]}
              rotation={[0.3, -0.2, 0.9]}
              scale={0.85}
            />

            <Bloom
              position={[-1.05, 1.05, 0.15]}
              rotation={[0.15, 0.25, 0.3]}
              scale={1.25}
            />
            <Bloom
              position={[-0.3, 0.32, 0.25]}
              rotation={[-0.2, -0.3, -0.4]}
              scale={0.95}
            />
            <Bloom
              position={[0.55, -0.4, 0.1]}
              rotation={[0.35, 0.4, 0.8]}
              scale={0.75}
            />

            <Bud
              position={[-0.5, -0.65, 0.2]}
              rotation={[0.2, 0.3, 3.0]}
              scale={1.1}
            />
            <Bud position={[1.05, 0.2, 0.1]} rotation={[0.1, 0, -0.9]} />
            <Bud
              position={[1.25, -0.95, -0.15]}
              rotation={[0.2, 0.2, -2.3]}
              scale={0.85}
            />
          </Merged>
        </group>
      </group>
    </group>
  );
}

/** Biên dịch shader trước, không chặn trang — để lần đầu cuộn tới hoa không bị khựng */
function Precompile() {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    void gl.compileAsync(scene, camera);
  }, [gl, scene, camera]);
  return null;
}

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
      <Precompile />
    </View>
  );
}

/**
 * Giữ canvas trùng khung nhìn bằng transform thay vì position: fixed — khi vuốt, canvas trôi
 * cùng trang nên hoa không bị giật so với nội dung.
 */
function FollowScroll({ target }: { target: RefObject<HTMLDivElement | null> }) {
  useFrame(({ size, setSize }) => {
    if (target.current)
      // eslint-disable-next-line react-hooks/immutability -- cập nhật DOM mỗi khung hình, không qua state
      target.current.style.transform = `translate3d(0, ${window.scrollY}px, 0)`;
    // Kích thước có thể được đo giữa lúc cuộn → gốc canvas luôn là đỉnh khung nhìn
    if (size.top) setSize(size.width, size.height, 0, size.left);
  }, -1);
  return null;
}

/** Canvas WebGL duy nhất vẽ mọi cành hoa — đặt một lần, trong phần tử `relative overflow-clip` ở đầu trang. */
export function FloralCanvas({ paused }: { paused: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  return (
    <div
      ref={box}
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-20 h-lvh"
    >
      <Canvas
        frameloop={paused ? "never" : "always"}
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        dpr={[1, 1.5]}
        resize={{ scroll: false }}
        flat
        gl={{ antialias: true, alpha: true }}
        style={{ pointerEvents: "none" }}
      >
        <FollowScroll target={box} />
        <View.Port />
      </Canvas>
    </div>
  );
}
