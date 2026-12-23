"use client";

import { useEffect, useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "./StickyFlavourLink.module.css";

// Phones only: keeps "Choose a flavour" within thumb reach once the hero has
// scrolled away, and steps aside while the flavours themselves are on screen.
export function StickyFlavourLink({ route, after, flavours }: { route: string; after: string; flavours: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById(after);
    const grid = document.getElementById(flavours);
    if (!hero || !grid) return;
    const onScreen = new Map<Element, boolean>([[hero, true], [grid, false]]);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) onScreen.set(entry.target, entry.isIntersecting);
      setVisible(![...onScreen.values()].some(Boolean));
    });
    observer.observe(hero);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [after, flavours]);

  return (
    <SiteLink href={`${route}#${flavours}`} className={styles.sticky} data-visible={visible} aria-hidden={!visible} tabIndex={visible ? undefined : -1} data-location="line_sticky">
      Choose a flavour
    </SiteLink>
  );
}
