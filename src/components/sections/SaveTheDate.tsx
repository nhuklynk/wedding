"use client";

import { useEffect, useState } from "react";
import { wedding } from "@/wedding.config";
import { formatDateLong, parseLocal } from "@/lib/date";

export default function SaveTheDate() {
  const date = parseLocal(wedding.date);
  return (
    <section className="px-6 py-24 text-center">
      <p className="eyebrow reveal">Ngày chung đôi</p>
      <h2 className="section-title reveal mt-3">Save the Date</h2>
      <p className="reveal mx-auto mt-6 max-w-lg font-serif text-xl leading-relaxed">
        {wedding.invitationText}
      </p>
      <p className="reveal mt-4 font-serif text-lg italic text-ink/70">{formatDateLong(wedding.date)}</p>

      <div className="card reveal mx-auto mt-12 max-w-2xl rounded-2xl p-6 sm:px-12 sm:py-10">
        <MonthCalendar date={date} />
      </div>

      <Countdown target={date} />
    </section>
  );
}

function MonthCalendar({ date }: { date: Date }) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const first = new Date(year, month, 1);
  // Lịch bắt đầu từ Thứ Hai
  const offset = (first.getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells = [...Array(offset).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];

  return (
    <div>
      <p className="font-serif text-2xl sm:text-3xl">
        Tháng {month + 1} · {year}
      </p>
      <div className="mt-4 grid grid-cols-7 gap-y-2 text-sm sm:mt-6 sm:gap-y-4 sm:text-lg">
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((d) => (
          <span key={d} className="text-xs font-medium text-gold sm:text-sm">
            {d}
          </span>
        ))}
        {cells.map((d, i) =>
          d === date.getDate() ? (
            <span key={i} className="relative flex items-center justify-center font-medium text-white">
              <svg viewBox="0 0 24 24" className="absolute h-9 w-9 text-accent sm:h-12 sm:w-12" fill="currentColor" aria-hidden>
                <path d="M12 21s-7.5-4.6-9.5-9.1C1 8.4 3.2 5 6.6 5c2 0 3.6 1.1 4.4 2.6h2C13.8 6.1 15.4 5 17.4 5 20.8 5 23 8.4 21.5 11.9 19.5 16.4 12 21 12 21Z" />
              </svg>
              <span className="relative">{d}</span>
            </span>
          ) : (
            <span key={i} className="py-1 text-ink/80">
              {d ?? ""}
            </span>
          ),
        )}
      </div>
    </div>
  );
}

function Countdown({ target }: { target: Date }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- giờ hiện tại chỉ có trên trình duyệt
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const diff = Math.max(0, target.getTime() - (now ?? target.getTime()));
  const parts = [
    { v: Math.floor(diff / 86_400_000), l: "Ngày" },
    { v: Math.floor(diff / 3_600_000) % 24, l: "Giờ" },
    { v: Math.floor(diff / 60_000) % 60, l: "Phút" },
    { v: Math.floor(diff / 1000) % 60, l: "Giây" },
  ];

  if (now !== null && diff === 0) {
    return <p className="reveal mt-10 font-script text-4xl text-accent">Chúng mình đã về chung một nhà!</p>;
  }

  return (
    <div className="reveal mx-auto mt-8 grid max-w-2xl grid-cols-4 gap-3 sm:gap-5">
      {parts.map((p) => (
        <div key={p.l} className="card rounded-xl py-3 sm:rounded-2xl sm:py-6">
          <p className="font-serif text-3xl tabular-nums text-accent sm:text-5xl">{now === null ? "--" : p.v}</p>
          <p className="text-[0.65rem] uppercase tracking-widest text-gold sm:mt-1 sm:text-xs">{p.l}</p>
        </div>
      ))}
    </div>
  );
}
