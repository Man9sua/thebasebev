"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "@/components/site/Icons";
import styles from "./HomeRelaunch.module.css";

// Horizontal row of line thumbnails with scroll arrows at both edges.
// Arrows show only when there is more to scroll in that direction.
export function HomeDrinkRow({ children }: { children: ReactNode }) {
  const rowRef = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    const max = row.scrollWidth - row.clientWidth;
    setEdges({ start: row.scrollLeft <= 2, end: row.scrollLeft >= max - 2 });
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    update();
    row.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      row.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const scroll = (direction: 1 | -1) => {
    const row = rowRef.current;
    if (!row) return;
    // One full page of whole items, plus the gap before the next one.
    const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
    row.scrollBy({ left: direction * (row.clientWidth + gap), behavior: "smooth" });
  };

  return (
    <div className={styles.drinkScroller}>
      <ul ref={rowRef} className={styles.drinkRow}>{children}</ul>
      <button type="button" className={`${styles.drinkArrow} ${styles.drinkArrowPrev}`} onClick={() => scroll(-1)} hidden={edges.start} aria-label="Previous lines">
        <ChevronLeft />
      </button>
      <button type="button" className={`${styles.drinkArrow} ${styles.drinkArrowNext}`} onClick={() => scroll(1)} hidden={edges.end} aria-label="More lines">
        <ChevronRight />
      </button>
    </div>
  );
}
