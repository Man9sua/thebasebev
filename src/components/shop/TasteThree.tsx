"use client";

import { useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "./TasteThree.module.css";

export const TASTE_LIMIT = 3;

/** Pick up to three flavours of a line and carry them to the free sample form. */
export function TasteThree({ line, name, flavours }: { line: string; name: string; flavours: readonly string[] }) {
  const [picked, setPicked] = useState<readonly string[]>([]);
  if (flavours.length < 2) return null;
  const limit = Math.min(TASTE_LIMIT, flavours.length);
  const toggle = (flavour: string) => setPicked((now) => (now.includes(flavour) ? now.filter((item) => item !== flavour) : [...now, flavour]));
  const href = `/request-samples?line=${line}${picked.length ? `&flavours=${encodeURIComponent(picked.join(","))}` : ""}`;
  return (
    <section className={styles.taste} aria-labelledby="taste-title">
      <div>
        <h2 id="taste-title">Taste {limit === 3 ? "three" : "two"} flavours free</h2>
        <p>Choose from {name}. We send the samples with doses to your café.</p>
      </div>
      <div className={styles.chips} role="group" aria-label={`Up to ${limit} flavours`} data-not-a-button>
        {flavours.map((flavour) => {
          const on = picked.includes(flavour);
          return <button key={flavour} type="button" aria-pressed={on} disabled={!on && picked.length >= limit} onClick={() => toggle(flavour)} data-not-a-button>{flavour}</button>;
        })}
      </div>
      <SiteLink href={href} className={`${styles.go} ds-btn-primary`}>{picked.length ? `Get ${picked.length} free ${picked.length === 1 ? "sample" : "samples"}` : "Get free samples"}</SiteLink>
    </section>
  );
}
