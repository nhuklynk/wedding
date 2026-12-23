"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const PhotoEnvelopeScene = dynamic(() => import("../envelope/PhotoEnvelope"), {
  ssr: false,
  loading: () => null,
});

/**
 * Màn đầu tiên khách thấy sau khi mở thiệp: "SAVE THE DATE", phong bì đỏ rượu với ảnh
 * cô dâu chú rể và bó hoa 3D. `active` = dựng cảnh 3D; `covered` = còn bị màn phong bì che nên chưa chạy.
 */
export default function OpeningEnvelope({
  active,
  covered,
}: {
  active: boolean;
  covered: boolean;
}) {
  const stage = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting));
    io.observe(stage.current!);
    return () => io.disconnect();
  }, []);

  return (
    <section
      aria-label="Save the date"
      className="relative flex min-h-svh flex-col items-center px-4 pt-[7vh] pb-[4vh]"
    >
      <p className="font-serif text-lg uppercase tracking-[0.35em] text-accent sm:text-xl">
        Save the date
      </p>
      <div
        ref={stage}
        className="relative mt-2 w-full max-w-3xl flex-1"
        style={{ minHeight: "min(78svh, 720px)" }}
      >
        {active && (
          <div className="absolute inset-0">
            <PhotoEnvelopeScene paused={paused || covered} />
          </div>
        )}
      </div>
    </section>
  );
}
