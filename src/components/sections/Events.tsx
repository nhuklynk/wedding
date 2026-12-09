import { wedding } from "@/wedding.config";
import {
  formatDateDots,
  formatTime,
  googleCalendarUrl,
  weekday,
} from "@/lib/date";

export default function Events() {
  const single = wedding.events.length === 1;
  return (
    <section className="mx-auto max-w-5xl px-6 py-24 text-center">
      <p className="eyebrow reveal">Sự kiện</p>
      <h2 className="section-title reveal mt-3">Lễ cưới</h2>

      <div className="mt-14 flex flex-wrap justify-center gap-6">
        {wedding.events.map((e) => (
          <article
            key={e.title}
            className={`card reveal flex w-full flex-col rounded-2xl px-6 py-8 ${
              single
                ? "max-w-3xl md:flex-row md:items-center md:px-12 md:py-12"
                : "max-w-sm"
            }`}
          >
            <div className={single ? "md:flex-1" : ""}>
              <p className="text-xs uppercase tracking-[0.3em] text-gold">
                {e.host}
              </p>
              <h3
                className={`mt-2 font-serif font-medium text-accent ${single ? "text-3xl md:text-4xl" : "text-3xl"}`}
              >
                {e.title}
              </h3>
              <p
                className={`mt-5 font-serif ${single ? "text-4xl md:text-6xl" : "text-4xl"}`}
              >
                {formatTime(e.start)}
              </p>
              <p className="mt-1 text-sm md:text-base">
                {weekday(e.start)} ·{" "}
                {formatDateDots(e.start).replaceAll(" ", "")}
              </p>
              {e.lunar && (
                <p className="text-sm italic text-ink/60">Âm lịch: {e.lunar}</p>
              )}
            </div>
            {single ? (
              <div className="md:hidden">
                <div className="ornament my-6 text-xs">✦</div>
              </div>
            ) : (
              <div className="ornament my-5 text-xs">✦</div>
            )}
            {single && (
              <div
                className="mx-10 hidden w-px self-stretch bg-gold/40 md:block"
                aria-hidden
              />
            )}
            <div
              className={`flex flex-col ${single ? "md:flex-[1.3]" : "flex-1"}`}
            >
              {e.venue && <p className="font-medium">{e.venue}</p>}
              <p
                className={`mt-1 flex-1 text-sm text-ink/70 ${single ? "md:text-base" : ""}`}
              >
                {e.address}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                <a
                  href={e.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Chỉ đường
                </a>
                <a
                  href={googleCalendarUrl({
                    title: `${e.title} — ${wedding.groom.name} & ${wedding.bride.name}`,
                    start: e.start,
                    durationMinutes: e.durationMinutes,
                    location: [e.venue, e.address].filter(Boolean).join(", "),
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost"
                >
                  Lưu lịch
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
