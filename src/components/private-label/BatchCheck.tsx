"use client";

import { useState } from "react";
import base from "@/components/about/AboutPage.module.css";
import { PageAnchor } from "@/components/site/PageAnchor";
import { SiteLink } from "@/components/site/SiteLink";
import { BATCH_DRINKS, batchFor, duration } from "./batch";
import type { BatchText } from "./client-text";
import { BRIEF_EVENT } from "./MenuBrief";
import styles from "./PrivateLabelPage.module.css";

const whole = (value: number) => value.toLocaleString("en-US");

export function BatchCheck({ route, samples, text }: { route: string; samples: string; text: BatchText }) {
  const [outlets, setOutlets] = useState(5);
  const [cups, setCups] = useState(30);
  const [grams, setGrams] = useState<number>(BATCH_DRINKS[0].grams);
  const result = batchFor(outlets, cups, grams);
  const advice = text.advice[result.advice];
  const drink = BATCH_DRINKS.find((item) => item.grams === grams)!;
  const brief = `${outlets} outlets, ${cups} cups a day in each. Drink: ${drink.name}.`;

  return (
    <div className={styles.batch}>
      <div className={styles.inputs}>
        <label><span>{text.outlets}</span><input type="number" inputMode="numeric" min={1} max={5000} value={outlets || ""} onChange={(event) => setOutlets(Math.min(5000, Math.max(0, Math.floor(Number(event.target.value)))))} /></label>
        <label><span>{text.cups}</span><input type="number" inputMode="numeric" min={1} max={2000} value={cups || ""} onChange={(event) => setCups(Math.min(2000, Math.max(0, Math.floor(Number(event.target.value)))))} /></label>
        <label><span>{text.drink}</span><select value={grams} onChange={(event) => setGrams(Number(event.target.value))}>{text.drinks.map((item) => <option key={item.grams} value={item.grams}>{item.name}</option>)}</select></label>
      </div>
      <div className={styles.answer} aria-live="polite">
        <p>{text.sell.replace("{n}", whole(result.perDay))}</p>
        <dl className={styles.lasts}>
          <div><dt>{text.pack}</dt><dd>{duration(result.pack, text.lasts)}</dd></div>
          <div><dt>{text.flavour}</dt><dd>{duration(result.flavour, text.lasts)}</dd></div>
        </dl>
        <h3>{advice.title}</h3>
        <p>{advice.text}</p>
        {result.advice === "ready"
          ? <SiteLink href={samples} className={`${base.act} ${base.dark}`}>{text.samples}</SiteLink>
          : <PageAnchor route={route} target="brief" className={`${base.act} ${base.dark}`} onClick={() => window.dispatchEvent(new CustomEvent(BRIEF_EVENT, { detail: brief }))}>{text.send}</PageAnchor>}
      </div>
    </div>
  );
}
