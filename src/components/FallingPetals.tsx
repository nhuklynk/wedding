"use client";

import { useEffect, useRef } from "react";

/** Cánh hoa rơi nhẹ (canvas 2D, nhẹ cho điện thoại) */
export default function FallingPetals({ count = 18 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const resize = () => {
      // Canvas cao 100lvh nên thanh địa chỉ ẩn/hiện khi cuộn không làm vẽ lại từ đầu
      if (w === canvas.clientWidth && h === canvas.clientHeight) return;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const colors = ["#f4c7cf", "#efb2bd", "#f9dde2", "#e9a3ad"];
    const petals = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h - h,
      r: 5 + Math.random() * 6,
      vy: 0.35 + Math.random() * 0.6,
      sway: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.03,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));

    let raf = 0;
    const tick = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.y += p.vy;
        p.rot += p.vr;
        const x = p.x + Math.sin(t / 1400 + p.sway) * 28;
        if (p.y > h + 20) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.55 + Math.abs(Math.sin(t / 900 + p.sway)) * 0.45);
        ctx.fillStyle = p.c;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(0, -p.r);
        ctx.bezierCurveTo(p.r, -p.r * 0.6, p.r * 0.8, p.r * 0.7, 0, p.r);
        ctx.bezierCurveTo(-p.r * 0.8, p.r * 0.7, -p.r, -p.r * 0.6, 0, -p.r);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [count]);

  return <canvas ref={ref} className="pointer-events-none fixed inset-x-0 top-0 z-30 h-lvh w-full" aria-hidden />;
}
