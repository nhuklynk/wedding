import { ImageResponse } from "next/og";
import { wedding } from "@/wedding.config";
import { formatDateDots, weekday } from "@/lib/date";

// Ảnh xem trước khi gửi link qua Zalo / Messenger / Facebook
export const alt = `Thiệp cưới ${wedding.groom.name} & ${wedding.bride.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Tải font (bản TTF, chỉ các ký tự cần dùng) từ Google Fonts lúc build */
async function loadFont(family: string, text: string, weight = 400) {
  "use cache";
  const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
  if (!src) throw new Error(`Không tải được font ${family}`);
  return (await fetch(src[1])).arrayBuffer();
}

export default async function Image() {
  const { groom, bride, theme } = wedding;
  const names = `${groom.name} & ${bride.name}`;
  const top = "TRÂN TRỌNG KÍNH MỜI";
  const date = formatDateDots(wedding.date);
  const sub = `${weekday(wedding.date)} · ${wedding.lunarDate}`;

  const [script, sans] = await Promise.all([
    loadFont("Great Vibes", names),
    loadFont("Be Vietnam Pro", `${top}${date}${sub}Thiệp mời cưới`),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(ellipse at center, #fffaf3 0%, #f1e4d2 75%, #e6d3bb 100%)",
          fontFamily: "Be Vietnam Pro",
        }}
      >
        <div
          style={{
            width: 1100,
            height: 530,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            border: `3px solid ${theme.gold}`,
            background: "rgba(255,253,248,0.85)",
          }}
        >
          <div style={{ fontSize: 26, letterSpacing: 10, color: theme.gold }}>{top}</div>
          <div
            style={{
              fontFamily: "Great Vibes",
              fontSize: Math.min(150, Math.floor(2200 / names.length)),
              whiteSpace: "nowrap",
              color: theme.accent,
              marginTop: 18,
              lineHeight: 1.2,
            }}
          >
            {names}
          </div>
          <div style={{ display: "flex", alignItems: "center", marginTop: 18, gap: 24 }}>
            <div style={{ width: 90, height: 2, background: theme.gold }} />
            <div style={{ fontSize: 44, color: theme.ink, letterSpacing: 4 }}>{date}</div>
            <div style={{ width: 90, height: 2, background: theme.gold }} />
          </div>
          <div style={{ fontSize: 26, color: theme.ink, opacity: 0.7, marginTop: 14 }}>{sub}</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Great Vibes", data: script, style: "normal", weight: 400 },
        { name: "Be Vietnam Pro", data: sans, style: "normal", weight: 400 },
      ],
    },
  );
}
