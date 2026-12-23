"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { wedding } from "@/wedding.config";

export default function Gallery() {
  const imgs = wedding.gallery;
  const [active, setActive] = useState<number | null>(null);

  const step = useCallback(
    (d: number) =>
      setActive((i) => (i === null ? i : (i + d + imgs.length) % imgs.length)),
    [imgs.length],
  );

  useEffect(() => {
    if (active === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, step]);

  return (
    <section className="overflow-hidden py-24">
      <div className="text-center">
        <p className="eyebrow reveal">Album</p>
        <h2 className="section-title reveal mt-3">Khoảnh khắc</h2>
      </div>

      <Carousel imgs={imgs} onOpen={setActive} />

      {active !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imgs[active]}
            alt={`Ảnh cưới ${active + 1}`}
            className="max-h-[85vh] max-w-full rounded-lg shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
          <NavBtn side="left" onClick={() => step(-1)} />
          <NavBtn side="right" onClick={() => step(1)} />
          <button
            className="absolute right-4 top-4 text-3xl text-white/80"
            aria-label="Đóng"
          >
            ×
          </button>
        </div>
      )}
    </section>
  );
}

function NavBtn({
  side,
  onClick,
}: {
  side: "left" | "right";
  onClick: () => void;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      aria-label={side === "left" ? "Ảnh trước" : "Ảnh sau"}
      className={`absolute top-1/2 -translate-y-1/2 rounded-full bg-white/15 px-4 py-3 text-2xl text-white ${
        side === "left" ? "left-3" : "right-3"
      }`}
    >
      {side === "left" ? "‹" : "›"}
    </button>
  );
}

/**
 * Băng chuyền ảnh 3D (coverflow): ảnh giữa nổi lên, hai bên xoay nghiêng ra sau.
 * Bấm ‹ › / vuốt / bấm ảnh bên cạnh để chuyển; bấm ảnh giữa để xem lớn. Tự chạy, dừng khi khách tương tác.
 */
function Carousel({
  imgs,
  onOpen,
}: {
  imgs: string[];
  onOpen: (i: number) => void;
}) {
  const n = imgs.length;
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);

  const go = useCallback((d: number) => setCur((c) => (c + d + n) % n), [n]);

  // Tự chuyển ảnh; dừng khi khách đang xem/tương tác
  useEffect(() => {
    if (paused || n < 2) return;
    const id = window.setInterval(() => go(1), 4500);
    return () => window.clearInterval(id);
  }, [paused, go, n]);

  const interact = () => setPaused(true);

  return (
    <div className="reveal mt-12">
      <div
        className="relative mx-auto h-[calc(min(62vw,360px)*4/3+40px)] max-w-6xl select-none [perspective:1400px]"
        onMouseEnter={interact}
        onTouchStart={interact}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        onPointerDown={(e) => (drag.current = { x: e.clientX, moved: false })}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.moved) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 40) {
            d.moved = true;
            interact();
            go(dx < 0 ? 1 : -1);
          }
        }}
        onPointerUp={() => setTimeout(() => (drag.current = null))}
        style={{ touchAction: "pan-y" }}
        role="region"
        aria-roledescription="carousel"
        aria-label="Album ảnh cưới"
        tabIndex={0}
      >
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          {imgs.map((src, i) => {
            // Khoảng cách vòng tròn tới ảnh hiện tại: -n/2 .. n/2
            let d = i - cur;
            if (d > n / 2) d -= n;
            if (d < -n / 2) d += n;
            const a = Math.abs(d);
            const hidden = a > 2;
            return (
              <button
                key={src}
                onClick={() => {
                  if (drag.current?.moved) return;
                  interact();
                  if (d === 0) onOpen(i);
                  else go(d);
                }}
                aria-label={
                  d === 0 ? `Xem lớn ảnh ${i + 1}` : `Chuyển tới ảnh ${i + 1}`
                }
                tabIndex={hidden ? -1 : 0}
                className="absolute left-1/2 top-1/2 aspect-[3/4] w-[min(62vw,360px)] overflow-hidden rounded-2xl border-4 border-white bg-white shadow-[0_30px_60px_-25px_rgba(59,47,42,0.6)] transition-all duration-700 ease-[cubic-bezier(.2,.8,.2,1)]"
                style={{
                  transform: `translate(-50%, -50%) translateX(${d * 58}%) translateZ(${-a * 220}px) rotateY(${-d * 38}deg)`,
                  zIndex: 10 - a,
                  opacity: hidden ? 0 : a === 2 ? 0.55 : 1,
                  pointerEvents: hidden ? "none" : "auto",
                  filter: a ? `brightness(${1 - a * 0.12})` : "none",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- ảnh do người dùng tự thay, có thể là svg/jpg */}
                <img
                  src={src}
                  alt={`Ảnh cưới ${i + 1}`}
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </button>
            );
          })}
        </div>

        <CarouselBtn side="left" onClick={() => (interact(), go(-1))} />
        <CarouselBtn side="right" onClick={() => (interact(), go(1))} />
      </div>

      <div className="mt-8 flex items-center justify-center gap-2">
        {imgs.map((src, i) => (
          <button
            key={src}
            onClick={() => (interact(), setCur(i))}
            aria-label={`Ảnh ${i + 1}`}
            className={`h-2 rounded-full transition-all duration-500 ${i === cur ? "w-8 bg-accent" : "w-2 bg-gold/40"}`}
          />
        ))}
      </div>
    </div>
  );
}

function CarouselBtn({
  side,
  onClick,
}: {
  side: "left" | "right";
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={side === "left" ? "Ảnh trước" : "Ảnh sau"}
      className={`absolute top-1/2 z-20 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-gold/50 bg-white/85 text-2xl text-accent shadow-lg backdrop-blur transition hover:scale-110 ${
        side === "left" ? "left-3 sm:left-8" : "right-3 sm:right-8"
      }`}
    >
      {side === "left" ? "‹" : "›"}
    </button>
  );
}
