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
  const music = useRef<MusicHandle>(null);
  const main = useRef<HTMLElement>(null);

  useReveal(main, introDone);

  const onStart = useCallback(() => music.current?.play(), []);
  const onDone = useCallback(() => {
    setIntroDone(true);
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      {!introDone && (
        <EnvelopeIntro guest={guest} onStart={onStart} onDone={onDone} />
      )}
      <MusicButton ref={music} />
      {introDone && <FallingPetals />}
      {/* Một canvas WebGL vẽ mọi cành hoa 3D — bật sau màn phong bì để không tranh tài nguyên */}
      {introDone && <FloralCanvas />}
      <main ref={main} className="relative overflow-x-hidden">
        <BotanicalBackdrop />
        <OpeningEnvelope active={introDone} />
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
