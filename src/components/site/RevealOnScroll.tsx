"use client";

import { useEffect } from "react";

// Sections marked data-reveal slide up 16 px and fade in once, when they enter the
// viewport. Without JS (or with reduced motion) everything is simply visible.
export function RevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const items = [...document.querySelectorAll<HTMLElement>(".v2 [data-reveal]")];
    // Already on screen: shown at once, no hide-then-show flicker.
    for (const item of items) if (item.getBoundingClientRect().top < window.innerHeight) item.dataset.in = "";
    document.documentElement.classList.add("v2-reveal");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.in = "";
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -10% 0px" });
    for (const item of items) if (!("in" in item.dataset)) observer.observe(item);
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("v2-reveal");
    };
  }, []);
  return null;
}
