import { wedding } from "@/wedding.config";
import { formatDateDots, weekday } from "@/lib/date";
import { FlowerSpray } from "@/components/Florals";

export default function Hero({ guest }: { guest: string | null }) {
  const { groom, bride, heroBackground: bg } = wedding;
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-6 text-center">
      {bg.src && (
        <div className="absolute inset-0 -z-10" aria-hidden>
          <picture>
            <source media="(orientation: portrait)" srcSet={bg.srcMobile} />
            <img
              src={bg.src}
              alt=""
              className="h-full w-full scale-105 object-cover"
              style={{ objectPosition: bg.focus }}
            />
          </picture>
          {/* Lớp màu giấy: đậm ở giữa (sau chữ), nhạt dần ra mép để thấy ảnh */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(ellipse 60% 55% at 50% 50%, var(--paper) 0%, transparent 100%), var(--paper)`,
              opacity: bg.fade,
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 45% 40% at 50% 50%, var(--paper), transparent)",
              opacity: Math.min(1, bg.fade + 0.25),
            }}
          />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-paper" />
        </div>
      )}
      <FlowerSpray corner="tl" className="z-10" size="w-[min(52vw,340px)]" />
      <Corner className="right-3 top-3 -scale-x-100" />
      <Corner className="bottom-3 left-3 -scale-y-100" />
      <FlowerSpray corner="br" className="z-10" size="w-[min(52vw,340px)]" />

      <div data-parallax className="flex flex-col items-center">
        <p className="eyebrow reveal">Save the date</p>
        <h1 className="reveal mt-6 font-script text-[clamp(3.2rem,15vw,7rem)] leading-[0.95] text-accent">
          {groom.name}
          <span className="my-1 block font-serif text-[0.45em] italic leading-none text-gold">
            &amp;
          </span>
          {bride.name}
        </h1>
        <div className="ornament reveal mt-8 font-serif text-2xl tracking-wider text-ink">
          {formatDateDots(wedding.date)}
        </div>
        <p className="reveal mt-2 font-serif text-lg italic text-ink/70">
          {weekday(wedding.date)} · {wedding.lunarDate}
        </p>
        {guest && (
          <p className="reveal mt-10 max-w-sm font-serif text-xl">
            Trân trọng kính mời{" "}
            <span className="font-semibold text-accent">{guest}</span>
          </p>
        )}
      </div>
    </section>
  );
}

/** Hoạ tiết góc thiệp */
function Corner({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`pointer-events-none absolute h-24 w-24 text-gold/70 sm:h-32 sm:w-32 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      aria-hidden
    >
      <path d="M4 116V4h112" />
      <path d="M12 116V12h104" opacity=".5" />
      <path d="M12 60c18-4 30-16 34-34M26 46c10 0 18-6 20-20M60 12c-4 18-16 30-34 34" />
      <circle cx="46" cy="26" r="3" fill="currentColor" />
      <circle cx="26" cy="46" r="3" fill="currentColor" />
      <path
        d="M30 30c6-10 16-14 26-10-6 2-10 6-12 12-4-4-9-4-14-2Z"
        fill="currentColor"
        opacity=".35"
      />
    </svg>
  );
}
