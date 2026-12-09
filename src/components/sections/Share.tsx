"use client";

import { useState } from "react";
import { wedding } from "@/wedding.config";

/** Link chung của thiệp (bỏ ?to=... của khách đang xem) */
function shareUrl() {
  return `${window.location.origin}${window.location.pathname}`;
}

export default function Share() {
  const [copied, setCopied] = useState(false);
  const title = `Thiệp cưới ${wedding.groom.name} & ${wedding.bride.name}`;

  const nativeShare = async () => {
    const url = shareUrl();
    if (navigator.share) {
      try {
        await navigator.share({ title, text: wedding.invitationText, url });
      } catch {
        /* người dùng huỷ */
      }
    } else copy();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Sao chép link thiệp:", shareUrl());
    }
  };

  const facebook = () =>
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl())}`,
      "_blank",
      "noopener,noreferrer,width=600,height=600",
    );

  return (
    <section className="px-6 py-16 text-center">
      <p className="eyebrow reveal">Chia sẻ</p>
      <h2 className="section-title reveal mt-3">Lan toả niềm vui</h2>
      <p className="reveal mx-auto mt-4 max-w-md text-ink/70">
        Gửi thiệp tới bạn bè, người thân qua Zalo, Messenger hoặc bất kỳ ứng dụng nào.
      </p>
      <div className="reveal mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={nativeShare} className="btn btn-primary">
          <ShareIcon /> Chia sẻ thiệp
        </button>
        <button onClick={copy} className="btn btn-ghost">
          {copied ? "Đã sao chép ✓" : "Sao chép link"}
        </button>
        <button onClick={facebook} className="btn btn-ghost">
          Facebook
        </button>
      </div>
    </section>
  );
}

function ShareIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}
