"use client";

import { useState } from "react";
import styles from "./SkuPage.module.css";

export type SkuGalleryFrame = { src: string; alt: string; srcSet?: string; sizes?: string; drink?: boolean };

// The lead photo plus its thumbnails: a click shows that photo in the large frame.
// On phones every frame stays in the swipe strip and nothing needs a click.
export function SkuGallery({ lead, rest }: { lead: SkuGalleryFrame; rest: SkuGalleryFrame[] }) {
  const [selected, setSelected] = useState(0);
  const frames = [lead, ...rest];
  const shown = frames[selected] ?? lead;

  return (
    <>
      <figure className={`${styles.frame} ${styles.frameMain} ${styles.leadFrame} ${lead.drink ? styles.drinkFrame : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- static export, files ship pre-sized */}
        <img src={lead.src} srcSet={lead.srcSet} sizes={lead.sizes} alt={lead.alt} width={lead.drink ? 900 : 1200} height={1200} loading="eager" fetchPriority="high" />
      </figure>
      {selected > 0 && (
        <figure className={`${styles.frame} ${styles.frameMain} ${styles.pickedFrame}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, files ship pre-sized */}
          <img src={shown.src} alt={shown.alt} width={1200} height={1200} />
        </figure>
      )}
      {frames.map((frame, index) => (
        <figure key={frame.src} className={`${styles.frame} ${index === 0 ? styles.leadThumb : ""} ${index === selected ? styles.currentThumb : ""}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, files ship pre-sized */}
          <img src={frame.src} alt={index === 0 ? "" : frame.alt} width={1200} height={1200} loading="lazy" />
          {frames.length > 1 && <button type="button" className={styles.pick} aria-label={`Show ${frame.alt}`} aria-current={index === selected} onClick={() => setSelected(index)} />}
        </figure>
      ))}
    </>
  );
}
