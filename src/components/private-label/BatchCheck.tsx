"use client";

import { useState } from "react";
import base from "@/components/about/AboutPage.module.css";
import { PageAnchor } from "@/components/site/PageAnchor";
import { SiteLink } from "@/components/site/SiteLink";
import { BATCH_DRINKS, batchFor, duration, FLAVOUR_KG, PACK_RUN } from "./batch";
import { BRIEF_EVENT } from "./MenuBrief";
import styles from "./PrivateLabelPage.module.css";

const ADVICE = {
  flavour: { title: "Your own flavour makes sense", text: "You sell a batch well within its 18 months of shelf life." },
  pack: { title: "Start with our base in your pack", text: "The taste is ready, the pack is yours. Your own flavour comes when sales grow." },
  ready: { title: "Start with ready bases", text: "Order from one pack and make the drink yours with the recipe." },
} as const;

const whole = (value: number) => value.toLocaleString("en-US");

export function BatchCheck() {
  const [outlets, setOutlets] = useState(5);
  const [cups, setCups] = useState(30);
  const [grams, setGrams] = useState<number>(BATCH_DRINKS[0].grams);
  const result = batchFor(outlets, cups, grams);
  const advice = ADVICE[result.advice];
  const drink = BATCH_DRINKS.find((item) => item.grams === grams)!;
  const brief = `${outlets} outlets, ${cups} cups a day in each. Drink: ${drink.name}.`;

  return (
    <div className={styles.batch}>
      <div className={styles.inputs}>
        <label><span>Outlets</span><input type="number" inputMode="numeric" min={1} max={5000} value={outlets || ""} onChange={(event) => setOutlets(Math.min(5000, Math.max(0, Math.floor(Number(event.target.value)))))} /></label>
        <label><span>Cups of this drink a day in one outlet</span><input type="number" inputMode="numeric" min={1} max={2000} value={cups || ""} onChange={(event) => setCups(Math.min(2000, Math.max(0, Math.floor(Number(event.target.value)))))} /></label>
        <label><span>Drink</span><select value={grams} onChange={(event) => setGrams(Number(event.target.value))}>{BATCH_DRINKS.map((item) => <option key={item.grams} value={item.grams}>{item.name}, {item.grams} g</option>)}</select></label>
      </div>
      <div className={styles.answer} aria-live="polite">
        <p>You sell {whole(result.perDay)} cups a day.</p>
        <dl className={styles.lasts}>
          <div><dt>Our base in your pack, {PACK_RUN.pouches} pouches</dt><dd>lasts {duration(result.pack)}</dd></div>
          <div><dt>Your own flavour, {FLAVOUR_KG} kg</dt><dd>lasts {duration(result.flavour)}</dd></div>
        </dl>
        <h3>{advice.title}</h3>
        <p>{advice.text}</p>
        {result.advice === "ready"
          ? <SiteLink href="/request-samples" className={`${base.act} ${base.dark}`}>Get free samples</SiteLink>
          : <PageAnchor route="/private-labeling" target="brief" className={`${base.act} ${base.dark}`} onClick={() => window.dispatchEvent(new CustomEvent(BRIEF_EVENT, { detail: brief }))}>Send these numbers</PageAnchor>}
      </div>
    </div>
  );
}
