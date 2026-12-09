"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type RefObject, useEffect } from "react";

/** Hiệu ứng hiện dần khi cuộn tới cho mọi phần tử có class `.reveal` */
export function useReveal(scope: RefObject<HTMLElement | null>, enabled: boolean) {
  useEffect(() => {
    if (!enabled || !scope.current) return;
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set(scope.current.querySelectorAll(".reveal"), { opacity: 1, y: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      ScrollTrigger.batch(".reveal", {
        start: "top 88%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.12 }),
      });
      // Tên trên hero bay lên nhẹ khi cuộn
      gsap.to("[data-parallax]", {
        yPercent: -25,
        ease: "none",
        scrollTrigger: { trigger: "[data-parallax]", start: "top top", end: "bottom top", scrub: true },
      });
    }, scope);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [scope, enabled]);
}
