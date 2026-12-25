"use client";

import { useState, type ReactNode } from "react";
import styles from "./PartnersStrip.module.css";

/** The moving row of logos with a visible pause button for keyboard and touch (WCAG 2.2.2). */
export function PartnersTrack({ seconds, children }: { seconds: number; children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className={styles.strip} data-paused={paused || undefined}>
      <div className={styles.viewport}>
        <ul className={styles.track} style={{ animationDuration: `${seconds}s` }}>{children}</ul>
      </div>
      <button type="button" className={`${styles.pause} ds-btn-secondary`} onClick={() => setPaused((now) => !now)} aria-label={paused ? "Play the client logos" : "Pause the client logos"}>
        {paused ? "Play" : "Pause"}
      </button>
    </div>
  );
}
