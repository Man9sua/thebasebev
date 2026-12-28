"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const CHEVRON = (d: string) => `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const PREV = CHEVRON("M15 5l-7 7 7 7");
const NEXT = CHEVRON("M9 5l7 7-7 7");

// Every horizontal row marked data-slider gets round arrows at its edges, like a store gallery.
// An arrow shows only when there is more to see on its side, so a row that fits shows none.
export function SliderArrows() {
  const pathname = usePathname();
  useEffect(() => {
    const cleanups: (() => void)[] = [];
    document.querySelectorAll<HTMLElement>("[data-slider]").forEach((row) => {
      const holder = row.parentElement;
      if (!holder || row.dataset.sliderReady) return;
      row.dataset.sliderReady = "1";
      holder.classList.add("ds-slider-holder");
      const make = (side: "prev" | "next") => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `ds-slide-arrow ds-slide-${side}`;
        button.setAttribute("aria-label", side === "prev" ? "Previous" : "Next");
        button.innerHTML = side === "prev" ? PREV : NEXT;
        button.addEventListener("click", () => {
          const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
          const first = Array.from(row.children).find((item) => (item as HTMLElement).offsetWidth > 0);
          const step = first ? first.getBoundingClientRect().width + gap : row.clientWidth * 0.8;
          const dir = (side === "prev" ? -1 : 1) * (getComputedStyle(row).direction === "rtl" ? -1 : 1);
          row.scrollBy({ left: dir * step, behavior: "smooth" });
        });
        holder.appendChild(button);
        return button;
      };
      const prev = make("prev");
      const next = make("next");
      const update = () => {
        // Measured on the items, so a row that snaps a few pixels in still counts as at its start.
        const box = row.getBoundingClientRect();
        const items = Array.from(row.children).filter((item) => (item as HTMLElement).offsetWidth > 0);
        const first = items[0]?.getBoundingClientRect();
        const last = items[items.length - 1]?.getBoundingClientRect();
        const rtl = getComputedStyle(row).direction === "rtl";
        const startHidden = !first || (rtl ? first.right <= box.right + 2 : first.left >= box.left - 2);
        const endHidden = !last || (rtl ? last.left >= box.left - 2 : last.right <= box.right + 2);
        prev.hidden = startHidden;
        next.hidden = endHidden;
        // The arrows sit on the middle of the row itself, not of the block around it.
        const top = row.offsetTop + row.offsetHeight / 2;
        const left = Math.max(8, row.offsetLeft + 8);
        const right = Math.max(8, holder.clientWidth - row.offsetLeft - row.offsetWidth + 8);
        prev.style.top = next.style.top = `${top}px`;
        prev.style.left = `${left}px`;
        next.style.right = `${right}px`;
      };
      update();
      row.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      cleanups.push(() => {
        row.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
        prev.remove();
        next.remove();
        delete row.dataset.sliderReady;
      });
    });
    return () => cleanups.forEach((fn) => fn());
  }, [pathname]);
  return null;
}
