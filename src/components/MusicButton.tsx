"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { wedding } from "@/wedding.config";

export type MusicHandle = { play: () => void };

/** Phần nhỏ của YouTube IFrame API mà thiệp dùng tới */
type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  setVolume: (v: number) => void;
  destroy: () => void;
};
type YTNamespace = {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string;
      width?: number;
      height?: number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: () => void;
        onError?: () => void;
        onStateChange?: (e: { data: number }) => void;
      };
    },
  ) => YTPlayer;
};
declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApi: Promise<YTNamespace> | null = null;
function loadYouTubeApi() {
  if (ytApi) return ytApi;
  ytApi = new Promise((resolve) => {
    if (window.YT?.Player) return resolve(window.YT);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT!);
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  });
  return ytApi;
}

/**
 * Nút bật/tắt nhạc nền.
 * - Có `music.youtube`: phát qua trình phát YouTube ẩn.
 * - Không có, hoặc video không phát được: dùng file `music.src`.
 * - Không có nguồn nào: nút tự ẩn.
 */
const MusicButton = forwardRef<MusicHandle>(function MusicButton(_, ref) {
  const { youtube, youtubeStart, src } = wedding.music;
  const [mode, setMode] = useState<"youtube" | "file" | null>(youtube ? "youtube" : null);
  const [playing, setPlaying] = useState(false);

  const audio = useRef<HTMLAudioElement>(null);
  const ytHost = useRef<HTMLDivElement>(null);
  const yt = useRef<YTPlayer | null>(null);
  const ytReady = useRef(false);
  const wantPlay = useRef(false);

  // Nguồn file: chỉ dùng khi file thật sự tồn tại
  useEffect(() => {
    if (mode !== null || !src) return;
    let alive = true;
    fetch(src, { method: "HEAD" })
      .then((r) => alive && r.ok && setMode("file"))
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [mode, src]);

  // Nguồn YouTube
  useEffect(() => {
    if (mode !== "youtube" || !ytHost.current) return;
    let alive = true;
    const host = document.createElement("div");
    ytHost.current.appendChild(host);
    loadYouTubeApi().then((YT) => {
      if (!alive) return;
      yt.current = new YT.Player(host, {
        videoId: youtube,
        width: 200,
        height: 200,
        playerVars: {
          autoplay: 0,
          controls: 0,
          disablekb: 1,
          playsinline: 1,
          loop: 1,
          playlist: youtube, // cần để video tự lặp
          start: youtubeStart || 0,
          rel: 0,
        },
        events: {
          onReady: () => {
            ytReady.current = true;
            yt.current?.setVolume(70);
            if (wantPlay.current) yt.current?.playVideo();
          },
          onStateChange: (e) => {
            if (e.data === 1) setPlaying(true);
            if (e.data === 2) setPlaying(false);
          },
          // Video bị chặn nhúng / không tồn tại → chuyển sang file nhạc
          onError: () => {
            yt.current?.destroy();
            yt.current = null;
            setMode(null);
          },
        },
      });
    });
    return () => {
      alive = false;
      yt.current?.destroy();
      yt.current = null;
      ytReady.current = false;
    };
  }, [mode, youtube, youtubeStart]);

  const play = () => {
    wantPlay.current = true;
    if (mode === "youtube") {
      if (ytReady.current) yt.current?.playVideo();
      return;
    }
    audio.current
      ?.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  };

  const pause = () => {
    wantPlay.current = false;
    if (mode === "youtube") yt.current?.pauseVideo();
    else audio.current?.pause();
    setPlaying(false);
  };

  useImperativeHandle(ref, () => ({ play }));

  if (!mode) return null;

  return (
    <>
      {mode === "file" && <audio ref={audio} src={src} loop preload="auto" />}
      {mode === "youtube" && (
        // Trình phát ẩn: không dùng display:none vì một số trình duyệt sẽ không phát
        <div
          ref={ytHost}
          aria-hidden
          className="pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0"
        />
      )}
      <button
        onClick={() => (playing ? pause() : play())}
        aria-label={playing ? "Tắt nhạc" : "Bật nhạc"}
        className="fixed bottom-5 right-5 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-gold/60 bg-white/80 text-accent shadow-lg backdrop-blur"
      >
        <svg
          viewBox="0 0 24 24"
          className={`h-5 w-5 ${playing ? "animate-[spin_4s_linear_infinite]" : ""}`}
          fill="currentColor"
        >
          <path d="M9 18V5l12-2v13" stroke="currentColor" strokeWidth="2" fill="none" />
          <circle cx="6" cy="18" r="3" />
          <circle cx="18" cy="16" r="3" />
        </svg>
        {!playing && <span className="absolute h-[2px] w-7 rotate-45 rounded bg-accent" aria-hidden />}
      </button>
    </>
  );
});

export default MusicButton;
