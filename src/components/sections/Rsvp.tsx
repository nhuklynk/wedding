"use client";

import { useState } from "react";
import { wedding } from "@/wedding.config";
import { formatDateDots } from "@/lib/date";
import { sendWish } from "@/lib/wishes";

type Status = "idle" | "sending" | "done" | "error";

export default function Rsvp({ guest }: { guest: string | null }) {
  const [status, setStatus] = useState<Status>("idle");
  const [attending, setAttending] = useState("yes");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const data = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));
    setStatus("sending");
    try {
      // Gửi lên Google Sheets; lời chúc (nếu có) hiện luôn trong Sổ lời chúc
      const { name = "", message = "", ...rest } = data;
      await sendWish(name, message, { type: "rsvp", ...rest });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="rsvp" className="px-6 py-24">
      <div className="text-center">
        <p className="eyebrow reveal">RSVP</p>
        <h2 className="section-title reveal mt-3">Xác nhận tham dự</h2>
        <p className="reveal mt-4 text-ink/70">
          Vui lòng phản hồi trước ngày {formatDateDots(wedding.rsvp.deadline).replaceAll(" ", "")} để gia
          đình chuẩn bị chu đáo nhất.
        </p>
      </div>

      <div className="card reveal mx-auto mt-10 max-w-lg rounded-2xl p-6 sm:p-8">
        {status === "done" ? (
          <div className="py-10 text-center">
            <p className="font-script text-5xl text-accent">Cảm ơn bạn!</p>
            <p className="mt-4">
              {attending === "yes"
                ? "Hẹn gặp bạn trong ngày vui của chúng mình."
                : "Rất tiếc vì bạn không thể đến, cảm ơn lời chúc của bạn."}
            </p>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-5">
            <Field label="Họ và tên">
              <input
                name="name"
                required
                defaultValue={guest ?? ""}
                className="input"
                placeholder="Tên của bạn"
              />
            </Field>

            <Field label="Bạn sẽ đến chứ?">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["yes", "Chắc chắn rồi!"],
                  ["no", "Rất tiếc, không thể"],
                ].map(([v, l]) => (
                  <label
                    key={v}
                    className={`cursor-pointer rounded-xl border px-3 py-3 text-center text-sm transition ${
                      attending === v ? "border-accent bg-accent text-white" : "border-gold/50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="attending"
                      value={v}
                      checked={attending === v}
                      onChange={() => setAttending(v)}
                      className="sr-only"
                    />
                    {l}
                  </label>
                ))}
              </div>
            </Field>

            {attending === "yes" && (
              <div className="grid grid-cols-2 gap-3">
                <Field label="Số người">
                  <select name="guests" className="input" defaultValue="1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Khách của">
                  <select name="side" className="input" defaultValue="Nhà trai">
                    <option>Nhà trai</option>
                    <option>Nhà gái</option>
                  </select>
                </Field>
              </div>
            )}

            <Field label="Lời chúc">
              <textarea
                name="message"
                rows={3}
                className="input resize-none"
                placeholder="Gửi lời chúc tới cô dâu chú rể..."
              />
            </Field>

            <button type="submit" disabled={status === "sending"} className="btn btn-primary w-full py-3">
              {status === "sending" ? "Đang gửi..." : "Gửi xác nhận"}
            </button>
            {status === "error" && (
              <p className="text-center text-sm text-accent">Gửi không thành công, vui lòng thử lại.</p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs uppercase tracking-[0.2em] text-gold">{label}</span>
      {children}
    </label>
  );
}
