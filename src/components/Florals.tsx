"use client";

import { useEffect, useId, useRef, useState } from "react";
import dynamic from "next/dynamic";

/** Hoa 3D (three.js) — chỉ tải trên trình duyệt */
const FlowerView3D = dynamic(() => import("./florals3d/Flowers3D"), {
  ssr: false,
});
export const FloralCanvas = dynamic(
  () => import("./florals3d/Flowers3D").then((m) => m.FloralCanvas),
  { ssr: false },
);

/** Trình duyệt có WebGL không (không có thì dùng hoa vẽ phẳng) */
let webglCache: boolean | null = null;
function useWebGL() {
  const [ok, setOk] = useState<boolean | null>(webglCache);
  useEffect(() => {
    if (webglCache === null) {
      try {
        const c = document.createElement("canvas");
        webglCache = !!(c.getContext("webgl2") || c.getContext("webgl"));
      } catch {
        webglCache = false;
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chỉ kiểm tra được trên trình duyệt
    setOk(webglCache);
  }, []);
  return ok;
}

/**
 * Hoạ tiết hoa tự vẽ (SVG) — cành hoa đỏ rượu đặt ở góc các phần và nền lá vẽ nét.
 * Màu lấy từ theme (accent / gold) nên đổi màu chủ đạo trong config là hoa đổi theo.
 */

type Corner = "tl" | "tr" | "bl" | "br";

const flip: Record<Corner, string> = {
  tl: "",
  tr: "-scale-x-100",
  bl: "-scale-y-100",
  br: "-scale-100",
};
const place: Record<Corner, string> = {
  tl: "left-0 top-0 -translate-x-[18%] -translate-y-[12%]",
  tr: "right-0 top-0 translate-x-[18%] -translate-y-[12%]",
  bl: "left-0 bottom-0 -translate-x-[18%] translate-y-[12%]",
  br: "right-0 bottom-0 translate-x-[18%] translate-y-[12%]",
};

/** Cành hoa đặt ở một góc của phần chứa nó (phần chứa cần `relative`). */
export function FlowerSpray({
  corner = "tl",
  className = "",
  size = "w-[34vw] sm:w-[min(46vw,300px)]",
}: {
  corner?: Corner;
  className?: string;
  size?: string;
}) {
  const webgl = useWebGL();
  const box = useRef<HTMLDivElement>(null);
  // Chỉ dựng hoa khi còn cách một màn hình → không dồn mọi cành vào một lúc
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setNear(true);
        io.disconnect();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={box}
      aria-hidden
      className={`pointer-events-none absolute z-0 aspect-square ${place[corner]} ${size} ${className}`}
    >
      {!near ? null : webgl ? (
        <FlowerView3D corner={corner} className="h-full w-full" />
      ) : webgl === false ? (
        <div className={flip[corner]}>
          <div className="sway origin-top-left">
            <SprayArt />
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Một bông hoa 5 cánh */
function Bloom({
  x,
  y,
  r,
  rot = 0,
  id,
}: {
  x: number;
  y: number;
  r: number;
  rot?: number;
  id: string;
}) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 40})`}>
      {petals.map((a, i) => (
        <path
          key={a}
          transform={`rotate(${a})`}
          d="M0 0C-16-8-22-30-12-44C-6-52 6-52 12-44C22-30 16-8 0 0Z"
          fill={`url(#${id}-petal)`}
          stroke="var(--accent)"
          strokeOpacity=".35"
          strokeWidth="1"
          opacity={i % 2 ? 0.92 : 1}
        />
      ))}
      {/* gân cánh */}
      {petals.map((a) => (
        <path
          key={`v${a}`}
          transform={`rotate(${a})`}
          d="M0-6C-2-18-1-30 0-38"
          stroke="#fff"
          strokeOpacity=".18"
          strokeWidth="1.2"
          fill="none"
        />
      ))}
      <circle r="9" fill={`url(#${id}-heart)`} />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <circle
          key={`s${a}`}
          transform={`rotate(${a}) translate(0 -7)`}
          r="1.8"
          fill="var(--gold)"
        />
      ))}
    </g>
  );
}

function Bud({
  x,
  y,
  rot,
  s = 1,
}: {
  x: number;
  y: number;
  rot: number;
  s?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M0 0C-7-6-8-18 0-26C8-18 7-6 0 0Z"
        fill="var(--accent)"
        opacity=".9"
      />
      <path
        d="M0 0C-4-4-5-12 0-20"
        stroke="#fff"
        strokeOpacity=".2"
        fill="none"
      />
      <path
        d="M0 2C-6 0-8-6-7-10M0 2C6 0 8-6 7-10"
        stroke="#5d6b4a"
        strokeWidth="2"
        fill="none"
      />
    </g>
  );
}

function Leaf({
  x,
  y,
  rot,
  s = 1,
}: {
  x: number;
  y: number;
  rot: number;
  s?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path
        d="M0 0C18-14 48-14 70 0C48 14 18 14 0 0Z"
        fill="#6f7d58"
        opacity=".85"
      />
      <path d="M2 0H66" stroke="#dfe5cf" strokeOpacity=".5" strokeWidth="1" />
    </g>
  );
}

function SprayArt() {
  const id = `fl${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg
      viewBox="0 0 320 320"
      className="h-auto w-full drop-shadow-[0_10px_14px_rgba(59,47,42,0.25)]"
    >
      <defs>
        <radialGradient id={`${id}-petal`} cx=".5" cy=".9" r="1">
          <stop offset="0" stopColor="#4a1219" />
          <stop offset=".45" stopColor="var(--accent)" />
          <stop offset="1" stopColor="#c4626c" />
        </radialGradient>
        <radialGradient id={`${id}-heart`}>
          <stop offset="0" stopColor="#f3d9a4" />
          <stop offset="1" stopColor="#7a2430" />
        </radialGradient>
      </defs>

      {/* cành chính */}
      <path
        d="M8 4C40 40 70 70 96 112C118 148 150 176 196 196C232 212 262 236 284 270"
        stroke="#5a4a3a"
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M96 112C80 140 74 170 78 206"
        stroke="#5a4a3a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M196 196C200 170 214 150 236 136"
        stroke="#5a4a3a"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />

      <Leaf x={40} y={42} rot={-20} s={0.9} />
      <Leaf x={70} y={78} rot={110} s={0.8} />
      <Leaf x={150} y={170} rot={-40} s={0.75} />
      <Leaf x={232} y={222} rot={150} s={0.7} />

      <Bud x={78} y={206} rot={190} s={1.1} />
      <Bud x={236} y={136} rot={60} />
      <Bud x={284} y={270} rot={140} s={0.9} />
      <Bud x={262} y={236} rot={100} s={0.75} />

      <Bloom x={60} y={56} r={46} rot={12} id={id} />
      <Bloom x={118} y={136} r={36} rot={-20} id={id} />
      <Bloom x={196} y={196} r={30} rot={30} id={id} />
    </svg>
  );
}

/** Nền lá vẽ nét mờ, phủ cả trang */
export function BotanicalBackdrop() {
  return (
    <svg
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full text-gold opacity-[0.08]"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 1200 800"
    >
      <defs>
        <g
          id="frond"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        >
          <path d="M0 0C40-60 90-110 160-150" />
          {[20, 45, 70, 95, 120].map((t, i) => (
            <g key={t}>
              <path d={`M${t * 1.1} ${-t * 0.95}c-10-30-6-55 10-75`} />
              <path
                d={`M${t * 1.1} ${-t * 0.95}c26-6 50 2 66 22`}
                opacity={i % 2 ? 0.7 : 1}
              />
            </g>
          ))}
        </g>
      </defs>
      <use href="#frond" transform="translate(40 820) rotate(-8) scale(2.2)" />
      <use
        href="#frond"
        transform="translate(1180 760) scale(-2,2) rotate(-14)"
      />
      <use
        href="#frond"
        transform="translate(1160 -20) scale(-1.8,-1.8) rotate(8)"
      />
      <use
        href="#frond"
        transform="translate(30 10) scale(1.6,-1.6) rotate(-4)"
      />
    </svg>
  );
}
