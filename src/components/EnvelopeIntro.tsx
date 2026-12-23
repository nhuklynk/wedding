"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import { wedding } from "@/wedding.config";

const EnvelopeScene = dynamic(() => import("./envelope/EnvelopeScene"), {
  ssr: false,
  loading: () => null,
});

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Props = {
  guest: string | null;
  /** Phong bì đã hiện và khách chưa chạm */
  onReady: () => void;
  /** Gọi ngay khi khách chạm (dùng để bật nhạc — trình duyệt yêu cầu thao tác người dùng) */
  onStart: () => void;
  onDone: () => void;
};

const cover = wedding.cover;

export default function EnvelopeIntro({ guest, onReady, onStart, onDone }: Props) {
  const [open, setOpen] = useState(false);
  const [fading, setFading] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- WebGL chỉ kiểm tra được trên trình duyệt
    setWebgl(hasWebGL());
    document.body.classList.add("locked");
    return () => document.body.classList.remove("locked");
  }, []);

  const finish = useCallback(() => {
    setFading(true);
    window.setTimeout(onDone, 900);
  }, [onDone]);

  const start = () => {
    if (open) return;
    setOpen(true);
    onStart();
    if (webgl === false) finish();
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col bg-[radial-gradient(ellipse_at_center,#fffaf3_0%,#f1e4d2_70%,#e6d3bb_100%)] transition-opacity duration-[900ms] ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      onClick={start}
      role="button"
      tabIndex={0}
      aria-label="Mở thiệp cưới"
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && start()}
    >
      <div
        className={`pt-[9vh] text-center transition-all duration-700 ${open ? "-translate-y-4 opacity-0" : ""}`}
      >
        <p className="eyebrow">Thiệp mời cưới</p>
        <p className="mt-3 font-serif text-2xl italic text-ink/80">
          {guest ? (
            <>
              Kính gửi <span className="not-italic font-medium text-accent">{guest}</span>
            </>
          ) : (
            "Kính gửi Quý khách"
          )}
        </p>
      </div>

      <div className="relative flex-1">
        {cover.src && (
          <div
            className={`pointer-events-none absolute left-1/2 top-[3%] aspect-[3/4] h-[50%] -translate-x-1/2 transition-all duration-1000 ${
              open ? "-translate-y-6 scale-95 opacity-0" : "opacity-100"
            }`}
          >
            <div className="relative h-full w-full overflow-hidden rounded-t-full border-[5px] border-white shadow-[0_20px_50px_-20px_rgba(59,47,42,0.55)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- ảnh do người dùng tự thay */}
              <img
                src={cover.src}
                alt={`${wedding.groom.name} & ${wedding.bride.name}`}
                className="h-full w-full object-cover"
                style={{ objectPosition: cover.focus }}
              />
            </div>
            <div className="absolute -inset-2.5 rounded-t-full border border-gold/60" aria-hidden />
          </div>
        )}
        {webgl ? (
          <EnvelopeScene open={open} onReady={open ? undefined : onReady} onOpened={finish} lowered={!!cover.src} />
        ) : webgl === false ? (
          <div className="flex h-full items-center justify-center">
            <div className="relative h-44 w-64 rounded-sm bg-[#f3e7d6] shadow-xl">
              <div className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#7a2530] font-script text-2xl text-[#ffe6d7]">
                {wedding.groom.initial}
                {wedding.bride.initial}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <div
        className={`pb-[10vh] text-center transition-all duration-500 ${open ? "translate-y-4 opacity-0" : ""}`}
      >
        <p className="px-4 font-script text-4xl text-accent sm:text-5xl">
          {wedding.groom.name} & {wedding.bride.name}
        </p>
        <span className="btn btn-primary mt-6 animate-pulse">Chạm để mở thiệp</span>
      </div>
    </div>
  );
}
