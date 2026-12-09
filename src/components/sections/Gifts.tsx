"use client";

import { useState } from "react";
import { wedding, type GiftAccount } from "@/wedding.config";

/** Bỏ dấu tiếng Việt cho nội dung chuyển khoản */
function noAccent(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
}

function qrUrl(a: GiftAccount) {
  const p = new URLSearchParams({
    accountName: a.accountName,
    addInfo: noAccent(`Mung cuoi ${wedding.groom.name} ${wedding.bride.name}`),
  });
  return `https://img.vietqr.io/image/${a.bankId}-${a.accountNo}-compact2.png?${p.toString()}`;
}

export default function Gifts() {
  const [open, setOpen] = useState(false);

  return (
    <section className="px-6 py-24 text-center">
      <p className="eyebrow reveal">Hộp mừng cưới</p>
      <h2 className="section-title reveal mt-3">Gửi lời yêu thương</h2>
      <p className="reveal mx-auto mt-4 max-w-md text-ink/70">
        Sự hiện diện của bạn là món quà quý giá nhất. Nếu không thể đến chung vui, bạn có thể gửi quà mừng
        qua mã QR bên dưới.
      </p>
      <button onClick={() => setOpen((o) => !o)} className="btn btn-ghost reveal mt-8">
        {open ? "Ẩn thông tin" : "🎁 Mở hộp mừng cưới"}
      </button>

      <div
        className={`mx-auto grid max-w-3xl gap-6 overflow-hidden transition-all duration-700 sm:grid-cols-2 ${
          open ? "mt-10 max-h-[2000px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        {wedding.gifts.map((g) => (
          <GiftCard key={g.accountNo} account={g} />
        ))}
      </div>
    </section>
  );
}

function GiftCard({ account: a }: { account: GiftAccount }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(a.accountNo);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* trình duyệt chặn clipboard */
    }
  };
  return (
    <div className="card rounded-2xl p-6">
      <p className="font-serif text-2xl text-accent">{a.label}</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh QR tạo động từ VietQR */}
      <img
        src={qrUrl(a)}
        alt={`Mã QR ${a.bankName}`}
        loading="lazy"
        className="mx-auto mt-4 aspect-square w-52 rounded-lg bg-white object-contain p-2"
      />
      <p className="mt-4 text-sm text-ink/70">{a.bankName}</p>
      <p className="font-serif text-2xl tracking-wider">{a.accountNo}</p>
      <p className="text-sm uppercase">{a.accountName}</p>
      <button onClick={copy} className="btn btn-ghost mt-4 py-2 text-xs">
        {copied ? "Đã sao chép ✓" : "Sao chép số tài khoản"}
      </button>
    </div>
  );
}
