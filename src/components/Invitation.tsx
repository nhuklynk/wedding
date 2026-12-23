"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import EnvelopeIntro from "./EnvelopeIntro";
import MusicButton, { type MusicHandle } from "./MusicButton";
import FallingPetals from "./FallingPetals";
import { useReveal } from "@/lib/useReveal";
import Hero from "./sections/Hero";
import OpeningEnvelope from "./sections/OpeningEnvelope";
import Families from "./sections/Families";
import SaveTheDate from "./sections/SaveTheDate";
import Events from "./sections/Events";
import MapSection from "./sections/MapSection";
import Story from "./sections/Story";
import Gallery from "./sections/Gallery";
import Rsvp from "./sections/Rsvp";
import Wishes from "./sections/Wishes";
import Share from "./sections/Share";
import Gifts from "./sections/Gifts";
import Footer from "./sections/Footer";
import { BotanicalBackdrop, FloralCanvas, FlowerSpray } from "./Florals";

/** Đọc tên khách từ URL: ?to=Anh+Minh (hoặc ?guest=...) */
function useGuest() {
  const [guest, setGuest] = useState<string | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const g = (p.get("to") ?? p.get("guest"))?.trim();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- chỉ đọc được URL trên trình duyệt
    if (g) setGuest(g.slice(0, 60));
  }, []);
  return guest;
}

export default function Invitation() {
  const guest = useGuest();
  const [introDone, setIntroDone] = useState(false);
  // Dựng sẵn hoa 3D phía sau màn phong bì trong lúc khách chưa chạm, để mở xong là hiện ngay
  const [warm, setWarm] = useState(false);
  const warmTimer = useRef(0);
  const music = useRef<MusicHandle>(null);
  const main = useRef<HTMLElement>(null);

  useReveal(main, introDone);

  const onReady = useCallback(() => {
    warmTimer.current = window.setTimeout(() => setWarm(true), 300);
  }, []);
  const onStart = useCallback(() => {
    // Chạm quá sớm: để dựng sau, không chen vào lúc phong bì đang mở
    window.clearTimeout(warmTimer.current);
    music.current?.play();
  }, []);
  const onDone = useCallback(() => {
    setIntroDone(true);
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      {!introDone && (
        <EnvelopeIntro guest={guest} onReady={onReady} onStart={onStart} onDone={onDone} />
      )}
      <MusicButton ref={music} />
      {introDone && <FallingPetals />}
      <main ref={main} className="relative overflow-clip">
        {/* Một canvas WebGL vẽ mọi cành hoa 3D — chỉ chạy sau màn phong bì để không tranh tài nguyên */}
        {(warm || introDone) && <FloralCanvas paused={!introDone} />}
        <BotanicalBackdrop />
        <OpeningEnvelope active={warm || introDone} covered={!introDone} />
        <Hero guest={guest} />
        {/* Cành hoa đặt sát mép màn hình, bên cạnh các phần */}
        <div className="relative">
          <FlowerSpray corner="tr" />
          <Families />
        </div>
        <div className="relative">
          <FlowerSpray corner="tl" />
          <SaveTheDate />
        </div>
        <div className="relative">
          <FlowerSpray corner="br" />
          <Events />
        </div>
        <MapSection />
        <div className="relative">
          <FlowerSpray corner="tl" size="w-[min(34vw,220px)]" />
          <Story />
        </div>
        <Gallery />
        <div className="relative">
          <FlowerSpray corner="tr" />
          <Rsvp guest={guest} />
        </div>
        <Wishes guest={guest} />
        <Gifts />
        <Share />
        <div className="relative">
          <FlowerSpray corner="bl" />
          <FlowerSpray corner="br" />
          <Footer />
        </div>
      </main>
    </>
  );
}
