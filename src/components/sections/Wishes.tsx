"use client";

import { useCallback, useEffect, useState } from "react";
import { wedding } from "@/wedding.config";
import { fetchWishes, localWishes, mergeWishes, sendWish, WISHES_EVENT, type Wish } from "@/lib/wishes";

export default function Wishes({ guest }: { guest: string | null }) {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(!!wedding.rsvp.endpoint);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const refresh = useCallback(async () => {
    const local = localWishes();
    setWishes((prev) => mergeWishes(prev, local));
    try {
      const remote = await fetchWishes();
      setWishes(mergeWishes(remote, local));
    } catch {
      /* không đọc được Sheets: vẫn hiện lời chúc tại máy */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dữ liệu chỉ có trên trình duyệt
    refresh();
    window.addEventListener(WISHES_EVENT, refresh);
    return () => window.removeEventListener(WISHES_EVENT, refresh);
  }, [refresh]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = String(fd.get("name") ?? "");
    const message = String(fd.get("message") ?? "");
    if (!message.trim()) return;
    setSending(true);
    try {
      await sendWish(name, message, { type: "wish" });
      form.reset();
      setSent(true);
      window.setTimeout(() => setSent(false), 2500);
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="wishes" className="mx-auto max-w-5xl px-6 py-24">
      <div className="text-center">
        <p className="eyebrow reveal">Guestbook</p>
        <h2 className="section-title reveal mt-3">Sổ lời chúc</h2>
        <p className="reveal mx-auto mt-4 max-w-md text-ink/70">
          Gửi đôi lời yêu thương tới {wedding.groom.name} & {wedding.bride.name}.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-[2fr_3fr]">
        <form onSubmit={submit} className="card reveal space-y-4 self-start rounded-2xl p-6">
          <input
            name="name"
            required
            maxLength={60}
            defaultValue={guest ?? ""}
            placeholder="Tên của bạn"
            className="input"
          />
          <textarea
            name="message"
            required
            maxLength={500}
            rows={4}
            placeholder="Lời chúc của bạn..."
            className="input resize-none"
          />
          <button type="submit" disabled={sending} className="btn btn-primary w-full py-3">
            {sending ? "Đang gửi..." : sent ? "Đã gửi, cảm ơn bạn! ♥" : "Gửi lời chúc"}
          </button>
        </form>

        <div className="card reveal rounded-2xl p-2">
          <ul className="max-h-[440px] space-y-3 overflow-y-auto p-3 [scrollbar-width:thin]">
            {wishes.length === 0 && (
              <li className="py-16 text-center font-serif text-lg italic text-ink/60">
                {loading ? "Đang tải lời chúc..." : "Hãy là người đầu tiên gửi lời chúc ♥"}
              </li>
            )}
            {wishes.map((w, i) => (
              <li
                key={`${w.time}-${i}`}
                className="rounded-xl border border-gold/25 bg-white/70 px-4 py-3 animate-[fadeIn_.5s_ease]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent/10 font-serif text-lg text-accent">
                    {(w.name || "?").trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-medium">{w.name || "Khách mời"}</p>
                    {w.time && <p className="text-xs text-ink/50">{timeAgo(w.time)}</p>}
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-line break-words leading-relaxed text-ink/85">{w.message}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function timeAgo(iso: string) {
  const t = new Date(iso).getTime();
  if (Number.isNaN(t)) return "";
  const s = Math.max(0, (Date.now() - t) / 1000);
  if (s < 60) return "vừa xong";
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} ngày trước`;
  const d = new Date(t);
  return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
}
