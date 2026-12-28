"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Sections rise into place as they scroll into view, as on Apple's product pages.
// The first screen is never hidden, and people who ask for less motion see the page as it is.
export function ScrollReveal() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section")).filter((section) => {
      if (section.parentElement?.closest("main section")) return false;
      const box = section.getBoundingClientRect();
      return box.top > window.innerHeight * 0.9;
    });
    if (!sections.length) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-shown", "");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    for (const section of sections) {
      section.setAttribute("data-reveal", "");
      observer.observe(section);
    }
    return () => {
      observer.disconnect();
      for (const section of sections) {
        section.removeAttribute("data-reveal");
        section.removeAttribute("data-shown");
      }
    };
  }, [pathname]);
  return null;
}
