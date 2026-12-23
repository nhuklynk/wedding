import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Cormorant_Garamond, Great_Vibes } from "next/font/google";
import { wedding } from "@/wedding.config";
import "./globals.css";

const script = Great_Vibes({
  variable: "--nf-script",
  weight: "400",
  subsets: ["latin", "vietnamese"],
});

const serif = Cormorant_Garamond({
  variable: "--nf-serif",
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  subsets: ["latin", "vietnamese"],
});

const sans = Be_Vietnam_Pro({
  variable: "--nf-sans",
  weight: ["300", "400", "500"],
  subsets: ["latin", "vietnamese"],
});

const title = `${wedding.groom.name} & ${wedding.bride.name} — Thiệp mời cưới`;

const siteUrl =
  wedding.siteUrl ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: wedding.invitationText,
  openGraph: { title, description: wedding.invitationText, type: "website", locale: "vi_VN" },
  twitter: { card: "summary_large_image", title, description: wedding.invitationText },
};

export const viewport: Viewport = {
  themeColor: wedding.theme.paper,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${script.variable} ${serif.variable} ${sans.variable} antialiased`}
      style={
        {
          "--paper": wedding.theme.paper,
          "--ink": wedding.theme.ink,
          "--accent": wedding.theme.accent,
          "--gold": wedding.theme.gold,
        } as React.CSSProperties
      }
    >
      {/* Tiện ích trình duyệt hay chèn thuộc tính vào body → bỏ cảnh báo lệch HTML */}
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
