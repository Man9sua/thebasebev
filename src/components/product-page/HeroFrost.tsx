"use client";

import { useEffect } from "react";

// As the page scrolls up, the hero picture melts into frosted glass, as in the Drinkit app.
// It writes one number, 0 to 1, that the stylesheet turns into blur and a pale veil.
export function HeroFrost({ target }: { target: string }) {
  useEffect(() => {
    const hero = document.getElementById(target);
    if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const height = Math.max(1, hero.offsetHeight);
      // The picture stays sharp for the first quarter of the hero, then frosts over the next 60%.
      const progress = Math.min(1, Math.max(0, (window.scrollY - height * 0.25) / (height * 0.6)));
      hero.style.setProperty("--frost", progress.toFixed(3));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) cancelAnimationFrame(frame); hero.style.removeProperty("--frost"); };
  }, [target]);
  return null;
}
