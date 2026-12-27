"use client";

import { useSyncExternalStore } from "react";
import base from "@/components/about/AboutPage.module.css";
import { aed, isAmount, wholeAed } from "@/components/resources/calculator/calc-model";
import { whatsAppHref } from "@/components/resources/blog-contact";
import { SiteLink } from "@/components/site/SiteLink";
import { MIN_DRINKS, checkMenu, oneDirhamMore, type Checked, type Group, type MenuRow } from "./menu-check";
import { exampleRows, menuRows, saveMenu, subscribeMenu } from "./menu-store";
import styles from "./Planner.module.css";

export type Idea = { name: string; line: string; flavour: string; grams: number; cost: string };

const GROUPS: readonly { id: Group; title: string; text: string; tip: (drink: Checked) => string }[] = [
  { id: "keep", title: "Keep and protect", text: "Guests buy them and they earn well. Do not change the recipe. Put them first on the menu.", tip: (drink) => `Brings ${wholeAed(drink.month)} a month` },
  { id: "price", title: "Raise the price or lower the cost", text: "Guests buy them, but one cup earns less than your average.", tip: (drink) => `AED 1 more brings ${wholeAed(oneDirhamMore(drink.sold))} a month at the same sales` },
  { id: "show", title: "Show them more", text: "One cup earns well, but few guests order it. Move it up, rename it, let the barista offer it.", tip: (drink) => `100 more cups bring ${wholeAed(drink.earns * 100)}` },
  { id: "replace", title: "Change or replace", text: "They sell little and earn little. Fix the recipe or give the place to a new drink.", tip: (drink) => `Brings only ${wholeAed(drink.month)} a month` },
];

const FIELDS = [
  { key: "price", label: "Menu price, AED" },
  { key: "cost", label: "Cost of a cup, AED" },
  { key: "sold", label: "Sold a month" },
] as const;

export function MenuCheck({ ideas }: { ideas: readonly Idea[] }) {
  const rows = useSyncExternalStore(subscribeMenu, menuRows, exampleRows);
  const { checked, month, average, ready } = checkMenu(rows);
  const example = rows === exampleRows();
  const change = (id: string, key: keyof MenuRow, value: string) => saveMenu(rows.map((row) => (row.id === id ? { ...row, [key]: value } : row)));
  const add = () => saveMenu([...rows, { id: crypto.randomUUID(), name: "", price: "", cost: "", sold: "" }]);
  const clear = () => saveMenu([1, 2, 3].map(() => ({ id: crypto.randomUUID(), name: "", price: "", cost: "", sold: "" })));
  const weak = checked.filter((drink) => drink.group === "replace");
  const message = ["Hi, I checked my menu on your site.", ...GROUPS.map((group) => {
    const names = checked.filter((drink) => drink.group === group.id).map((drink) => drink.name).join(", ");
    return names && `${group.title}: ${names}`;
  }).filter(Boolean), "Please help me improve it."].join("\n");

  return (
    <main id="main" className={`${base.page} ${styles.page}`}>
      <div className={styles.top}>
        <h1>Menu check</h1>
        <p>Enter your drinks, prices, costs and sales. You see which drinks make money and what to do with the rest.</p>
      </div>

      <section className={styles.part} aria-labelledby="mc-menu">
        <div className={styles.partHead}>
          <h2 id="mc-menu">Your drinks</h2>
          <p>{example ? "This is an example. Clear it and enter your own menu." : "Your menu stays in this browser. We do not see it."}</p>
        </div>
        <div className={styles.menu}>
          <div className={styles.menuHead} aria-hidden="true"><span>Drink</span>{FIELDS.map((field) => <span key={field.key}>{field.label}</span>)}<span /></div>
          {rows.map((row, index) => {
            const label = row.name.trim() || `Drink ${index + 1}`;
            return (
              <div key={row.id} className={styles.menuRow} role="group" aria-label={label}>
                <label className={styles.drinkName}><span>Drink</span><input name="menucheck-text" type="text" maxLength={60} autoComplete="off" value={row.name} onChange={(event) => change(row.id, "name", event.target.value)} /></label>
                {FIELDS.map((field) => (
                  <label key={field.key}><span>{field.label}</span><input name="menucheck-text" type="text" inputMode="decimal" autoComplete="off" aria-label={`${label}: ${field.label}`} aria-invalid={!isAmount(row[field.key])} value={row[field.key]} onChange={(event) => change(row.id, field.key, event.target.value)} /></label>
                ))}
                <button type="button" className={styles.remove} aria-label={`Remove ${label}`} onClick={() => saveMenu(rows.filter((item) => item.id !== row.id))} data-not-a-button>×</button>
              </div>
            );
          })}
        </div>
        <div className={styles.actions}>
          <button type="button" className={`${base.act} ${base.light}`} onClick={add} data-not-a-button>Add a drink</button>
          <button type="button" className={styles.link} onClick={clear} data-not-a-button>Clear and enter my menu</button>
          <SiteLink href="/resources/tools" className={base.more}>Count the cost of a cup</SiteLink>
        </div>
      </section>

      <section className={`${styles.part} ${styles.result}`} aria-labelledby="mc-result" aria-live="polite">
        <div className={styles.partHead}>
          <h2 id="mc-result">What to do with each drink</h2>
          {ready
            ? <p>The menu earns {wholeAed(month)} a month after ingredients and VAT, {aed(average)} from an average cup.</p>
            : <p>Enter at least {MIN_DRINKS} drinks with a price and sales.</p>}
        </div>
        {ready && (
          <div className={styles.groups}>
            {GROUPS.map((group) => {
              const drinks = checked.filter((drink) => drink.group === group.id);
              return (
                <article key={group.id} data-group={group.id}>
                  <h3>{group.title}</h3>
                  <p>{drinks.length ? group.text : "No drinks here now."}</p>
                  {drinks.length > 0 && <ul>{drinks.map((drink) => <li key={drink.id}><strong>{drink.name}</strong><span>{aed(drink.earns)} from a cup</span><span>{group.tip(drink)}</span></li>)}</ul>}
                </article>
              );
            })}
          </div>
        )}
        {ready && (
          <div className={styles.actions}>
            <button type="button" className={`${base.act} ${base.dark}`} onClick={() => window.print()} data-not-a-button>Print or save as PDF</button>
            <a href={whatsAppHref(message)} target="_blank" rel="noopener noreferrer" className={base.more} data-track="whatsapp">Send the result to WhatsApp</a>
          </div>
        )}
      </section>

      <section className={`${styles.part} ${styles.ideas}`} aria-labelledby="mc-ideas">
        <div className={styles.partHead}>
          <h2 id="mc-ideas">{weak.length === 1 && ready ? `Drinks to try instead of ${weak[0]!.name}` : "Drinks to try instead of the weak ones"}</h2>
          <p>We send the base for free. You taste it with your milk and decide.</p>
        </div>
        <div className={base.cards}>
          {ideas.map((idea) => (
            <article key={idea.name}>
              <h3>{idea.name}</h3>
              <p>{idea.grams} g of {idea.flavour} base in a cup, {idea.cost} ex VAT</p>
              <SiteLink href={`/request-samples?line=${idea.line}&flavours=${encodeURIComponent(idea.flavour)}`} className={base.more} aria-label={`Get a free sample: ${idea.name}`}>Get a free sample</SiteLink>
            </article>
          ))}
        </div>
      </section>

      <section className={`${styles.part} ${styles.how}`} aria-labelledby="mc-how">
        <div className={styles.partHead}>
          <h2 id="mc-how">How we count</h2>
          <p>A cup earns its menu price without 5% VAT, minus its ingredients. Wages and rent are not counted. A drink is popular when it sells at least 70% of an equal share of all cups. This method is called menu engineering, by Kasavana and Smith.</p>
          <p>Compare similar drinks. If you sell water or whole beans, leave them out.</p>
        </div>
      </section>
    </main>
  );
}
