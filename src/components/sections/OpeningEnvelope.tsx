"use client";

import dynamic from "next/dynamic";

const PhotoEnvelopeScene = dynamic(() => import("../envelope/PhotoEnvelope"), {
  ssr: false,
  loading: () => null,
});

/**
 * Màn đầu tiên khách thấy sau khi mở thiệp: "SAVE THE DATE", phong bì đỏ rượu với ảnh
 * cô dâu chú rể và bó hoa 3D. `active` = chỉ dựng cảnh 3D sau màn phong bì mở thiệp.
 */
export default function OpeningEnvelope({ active }: { active: boolean }) {
  return (
    <section
      aria-label="Save the date"
      className="relative flex min-h-svh flex-col items-center px-4 pt-[7vh] pb-[4vh]"
    >
      <p className="font-serif text-lg uppercase tracking-[0.35em] text-accent sm:text-xl">
        Save the date
      </p>
      <div
        className="relative mt-2 w-full max-w-3xl flex-1"
        style={{ minHeight: "min(78svh, 720px)" }}
      >
        {active && (
          <div className="absolute inset-0">
            <PhotoEnvelopeScene />
          </div>
        )}
      </div>
    </section>
  );
}
