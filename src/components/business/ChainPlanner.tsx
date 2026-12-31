"use client";

import { useState } from "react";
import base from "@/components/about/AboutPage.module.css";
import type { BriefText } from "@/components/private-label/client-text";
import { BRIEF_EVENT, MenuBrief } from "@/components/private-label/MenuBrief";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { aed, isAmount, num, signed, wholeAed } from "@/components/resources/calculator/calc-model";
import { PageAnchor } from "@/components/site/PageAnchor";
import { SiteLink } from "@/components/site/SiteLink";
import { useUaePrices } from "@/components/site/UaePrice";
import { LAUNCH_STEPS, TEST_DAYS, planChain, stepDate, testPacks, type ChainBase } from "./chain-plan";
import styles from "./Planner.module.css";

const ROUTE = "/chain-calculator";
const whole = (value: number) => Math.round(value).toLocaleString("en-US");
const count = (value: number, one: string, many: string) => `${whole(value)} ${value === 1 ? one : many}`;
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

function palletText(pallets: number) {
  if (pallets < 0.95) return "Less than one pallet";
  const text = pallets.toLocaleString("en-US", { maximumFractionDigits: 1 });
  return `${text} ${text === "1" ? "pallet" : "pallets"}`;
}

export function ChainPlanner({ bases, logistics, brief }: { bases: readonly ChainBase[]; logistics: { packsInCarton: number; cartonsOnPallet: number }; brief: BriefText }) {
  // A country with its own distributor counts volume and delivery here; the price comes from the distributor.
  const uaePrices = useUaePrices();
  const [id, setId] = useState(bases[0]!.id);
  const drink = bases.find((item) => item.id === id)!;
  const [outlets, setOutlets] = useState("50");
  const [cups, setCups] = useState("40");
  const [grams, setGrams] = useState(String(drink.grams));
  const [extra, setExtra] = useState("2");
  const [current, setCurrent] = useState("");
  const [testOutlets, setTestOutlets] = useState("2");
  const [launch, setLaunch] = useState("");
  const plan = planChain(drink, { outlets: num(outlets), cups: num(cups), grams: num(grams), extraGrams: num(extra), currentCost: num(current) }, logistics);
  const forTest = testPacks(num(testOutlets), num(cups), num(grams));
  const summary = `${num(outlets)} outlets, ${num(cups)} cups a day in each. Drink: ${drink.name}, ${num(grams)} g. About ${whole(plan.packs)} packs a month.${launch ? ` Launch date: ${launch}.` : ""}`;

  const pick = (next: string) => {
    setId(next);
    setGrams(String(bases.find((item) => item.id === next)!.grams));
  };

  return (
    <main id="main" className={`${base.page} ${shared.page} ${styles.page}`}>
      <div className={styles.top}>
        <h1>Chain calculator</h1>
        <p>Count one drink for all your outlets: volume, budget, the cost of a wrong dose, a test and the launch date.</p>
      </div>

      <section className={styles.part} aria-labelledby="cp-volume">
        <div className={styles.partHead}><h2 id="cp-volume">Volume and budget for a month</h2></div>
        <div className={styles.board}>
          <div className={shared.inputs}>
            <Field label="Outlets" value={outlets} onChange={setOutlets} />
            <Field label="Cups of this drink a day in one outlet" value={cups} onChange={setCups} />
            <label><span>Drink</span><select name="chainplanner-select" value={id} onChange={(event) => pick(event.target.value)}>{bases.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <Field label="Base in one cup, g" value={grams} onChange={setGrams} />
          </div>
          <div aria-live="polite">
            <dl className={styles.sums}>
              <div data-sum="packs"><dt>Packs of 500 g</dt><dd>{whole(plan.packs)}</dd></div>
              <div><dt>Weight</dt><dd>{whole(plan.kilos)} kg</dd></div>
              <div><dt>Delivery</dt><dd>{count(plan.cartons, "carton", "cartons")}<small>{palletText(plan.pallets)}</small></dd></div>
              {uaePrices && <>
                <div><dt>One cup costs you, ex VAT</dt><dd>{aed(plan.perCup)}</dd></div>
                <div data-sum="budget"><dt>Budget at the UAE price list, ex VAT</dt><dd>{wholeAed(plan.budget)}</dd></div>
              </>}
            </dl>
            <p className={styles.note}>{uaePrices ? `${drink.name}: ${drink.flavour} base at the UAE price list, ex VAT. For a chain we agree the price for the volume.` : "Our distributor in your country names the price for this volume."}</p>
            <PageAnchor route={ROUTE} target="brief" className={`${base.act} ${base.dark}`} onClick={() => window.dispatchEvent(new CustomEvent(BRIEF_EVENT, { detail: summary }))}>Ask for a price for this volume</PageAnchor>
          </div>
        </div>
      </section>

      {/* Both sums are counted at the UAE price list. */}
      {uaePrices && <section className={styles.part} aria-labelledby="cp-dose">
        <div className={styles.partHead}>
          <h2 id="cp-dose">What a small difference costs</h2>
          <p>In one cup it is almost nothing. In {count(num(outlets), "outlet", "outlets")} you see it in the monthly report.</p>
        </div>
        <div className={styles.pair}>
          <article>
            <h3>The barista puts in too much</h3>
            <Field label="Extra base in a cup, g" value={extra} onChange={setExtra} />
            <p className={styles.sum} data-sum="wrong-dose">{wholeAed(plan.wrongDose)} a month</p>
            <p>A dosing scoop, a recipe card at the bar and one short training solve most of it.</p>
            <SiteLink href="/my-menu" className={base.more}>Print recipe cards</SiteLink>
          </article>
          <article>
            <h3>Your base costs a different amount now</h3>
            <Field label="Syrup, sauce or powder in a cup now, AED" value={current} onChange={setCurrent} />
            <p className={styles.sum} data-sum="saving">{plan.saving === null ? "Enter your cost" : `${signed(plan.saving, wholeAed(plan.saving))} a month`}</p>
            <p>{plan.saving === null ? "Count only what the base replaces, without milk, coffee and the cup." : plan.saving >= 0 ? "This is how much you keep with our base." : "Our base costs more here. Compare the taste, the time and the waste too."}</p>
            <SiteLink href="/base-vs-syrup-vs-scratch" className={base.more}>Compare base, syrup and scratch</SiteLink>
          </article>
        </div>
      </section>}

      <section className={styles.part} aria-labelledby="cp-test">
        <div className={styles.partHead}>
          <h2 id="cp-test">Test before you open it everywhere</h2>
          <p>Take one busy outlet and one ordinary outlet. Run the new drink for four weeks.</p>
        </div>
        <div className={styles.board}>
          <div className={styles.testSize}>
            <Field label="Outlets in the test" value={testOutlets} onChange={setTestOutlets} />
            <p className={styles.sum} data-sum="test">{count(forTest, "pack", "packs")}</p>
            <p>For {TEST_DAYS} days at {num(cups)} cups a day. Taste free samples first, then order only this amount.</p>
          </div>
          <div>
            <h3>Write down before the start and compare after</h3>
            <ul className={styles.ticks}>
              <li>Cups sold a day, and what guests stopped buying instead</li>
              <li>Time from the order to the ready cup in the busiest hour</li>
              <li>Packs used against cups sold: this shows the real dose</li>
              <li>Drinks made again and guest complaints</li>
              <li>Profit from one cup, not only the cost percentage</li>
            </ul>
          </div>
        </div>
      </section>

      <section className={styles.part} aria-labelledby="cp-dates">
        <div className={styles.partHead}>
          <h2 id="cp-dates">When to start</h2>
          <p>Choose the day the drink must be in every outlet. We count back from it.</p>
        </div>
        <div className={`${shared.inputs} ${styles.launch}`}><label><span>Launch date</span><input name="chainplanner-date" type="date" value={launch} onChange={(event) => setLaunch(event.target.value)} /></label></div>
        <ol className={styles.dates}>
          {LAUNCH_STEPS.map((step) => {
            const day = stepDate(launch, step.days);
            return <li key={step.days}><strong>{day ? date.format(day) : step.days ? `${step.days / 7} weeks before` : "Launch day"}</strong><div><h3>{step.title}</h3><p>{step.text}</p></div></li>;
          })}
        </ol>
        <p className={styles.note}>Less time? A drink from a base we already make can go faster. Tell us the date and we will say what is possible.</p>
        <div className={styles.actions}><button type="button" className={`${base.act} ${base.light}`} onClick={() => window.print()} data-not-a-button>Print or save as PDF</button></div>
      </section>

      <section className={`${shared.section} ${shared.apply} ${styles.brief}`} id="brief" aria-labelledby="cp-brief">
        <div className={shared.head}>
          <h2 id="cp-brief">Send us your numbers</h2>
          <p>We come back with a price for your volume and free samples for the tasting.</p>
          <SiteLink href="/downloads" className={base.more}>Files for purchasing and quality</SiteLink>
          <SiteLink href="/chain-audit" className={base.more}>Free cost audit of your current recipes</SiteLink>
        </div>
        <MenuBrief text={brief} />
      </section>
    </main>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return <label className={styles.field}><span>{label}</span><input name="chainplanner-text" type="text" inputMode="decimal" autoComplete="off" aria-invalid={!isAmount(value)} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}
