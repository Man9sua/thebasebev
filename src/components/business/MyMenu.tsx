"use client";

import { useState } from "react";
import base from "@/components/about/AboutPage.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "./MyMenu.module.css";

export type MenuDrink = { id: string; line: string; name: string; serve: string; rows: readonly (readonly [string, string])[]; method: string };

/** Choose drinks and print recipe cards for the bar. "Save as PDF" is in the print window of every browser. */
export function MyMenu({ drinks }: { drinks: readonly MenuDrink[] }) {
  const [picked, setPicked] = useState<readonly string[]>([]);
  const [cafe, setCafe] = useState("");
  const lines = [...new Set(drinks.map((drink) => drink.line))];
  const cards = drinks.filter((drink) => picked.includes(drink.id));
  const toggle = (id: string) => setPicked((now) => (now.includes(id) ? now.filter((item) => item !== id) : [...now, id]));

  return (
    <main id="main" className={`${base.page} ${styles.page}`}>
      <div className={styles.choose}>
        <h1>Recipe cards for your bar</h1>
        <p>Choose the drinks you serve. Print the cards or save them as a PDF for your team.</p>
        <label className={styles.cafe}><span>Name of your café (optional)</span><input type="text" maxLength={60} value={cafe} onChange={(event) => setCafe(event.target.value)} /></label>
        <div className={styles.lines}>
          {lines.map((line) => (
            <fieldset key={line}>
              <legend>{line}</legend>
              {drinks.filter((drink) => drink.line === line).map((drink) => (
                <label key={drink.id}><input type="checkbox" checked={picked.includes(drink.id)} onChange={() => toggle(drink.id)} /><span>{drink.name}<small>{drink.serve}</small></span></label>
              ))}
            </fieldset>
          ))}
        </div>
        <div className={styles.actions}>
          <button type="button" className={`${base.act} ${base.dark}`} disabled={!cards.length} onClick={() => window.print()}>{cards.length ? `Print ${cards.length} ${cards.length === 1 ? "card" : "cards"}` : "Choose a drink"}</button>
          <SiteLink href="/request-samples" className={base.more}>Get free samples of the bases</SiteLink>
        </div>
      </div>
      {cards.length > 0 && (
        <section className={styles.sheet} aria-label="Your cards">
          {cafe.trim() && <h2>{cafe.trim()}</h2>}
          <div className={styles.cards}>
            {cards.map((drink) => (
              <article key={drink.id}>
                <h3>{drink.name}</h3>
                <p>{drink.serve}</p>
                <dl>{drink.rows.map(([item, dose]) => <div key={item}><dt>{item}</dt><dd>{dose}</dd></div>)}</dl>
                <p>{drink.method}</p>
              </article>
            ))}
          </div>
          <p className={styles.made}>Recipes by The Base, thebasebev.com</p>
        </section>
      )}
    </main>
  );
}
