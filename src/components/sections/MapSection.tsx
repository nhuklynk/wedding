"use client";

import { useState } from "react";
import { wedding } from "@/wedding.config";

/** Link nhúng Google Maps (không cần API key) */
function embedUrl(query: string) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&hl=vi&output=embed`;
}

export default function MapSection() {
  const events = wedding.events;
  const [active, setActive] = useState(events.length - 1); // mặc định: tiệc cưới
  const e = events[active];
  const query = e.mapQuery ?? e.address;

  return (
    <section id="map" className="mx-auto max-w-4xl px-6 py-24 text-center">
      <p className="eyebrow reveal">Địa điểm</p>
      <h2 className="section-title reveal mt-3">Bản đồ</h2>

      {events.length > 1 && (
        <div className="reveal mt-10 flex flex-wrap justify-center gap-2">
          {events.map((ev, i) => (
            <button
              key={ev.title}
              onClick={() => setActive(i)}
              className={`btn py-2 text-xs ${i === active ? "btn-primary" : "btn-ghost"}`}
            >
              {ev.title}
            </button>
          ))}
        </div>
      )}

      <div className="card reveal mt-10 overflow-hidden rounded-2xl p-2">
        <iframe
          key={query}
          title={`Bản đồ ${e.title}`}
          src={embedUrl(query)}
          className="h-[360px] w-full rounded-xl border-0 sm:h-[420px]"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className="flex flex-col items-center gap-3 px-4 py-5 sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="font-medium">{e.venue || e.title}</p>
            <p className="text-sm text-ink/70">{e.address}</p>
          </div>
          <a href={e.mapUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary shrink-0">
            Mở Google Maps
          </a>
        </div>
      </div>
    </section>
  );
}
