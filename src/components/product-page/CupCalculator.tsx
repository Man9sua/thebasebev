"use client";

import { useId, useState } from "react";
import { capital, cupMath, plural, type CalculatorFlavour } from "@/lib/cup-calculator";
import styles from "./CupCalculator.module.css";

export type { CalculatorFlavour };

const aed = (fils: number) => `AED ${(fils / 100).toLocaleString("en-AE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export function CupCalculator({ flavours, portion, pack }: { flavours: CalculatorFlavour[]; portion: string; pack: string }) {
  const id = useId();
  const [index, setIndex] = useState(0);
  const [cups, setCups] = useState(40);
  const [price, setPrice] = useState(18);
  const flavour = flavours[index] ?? flavours[0];
  const result = cupMath(flavour, cups, price);

  return (
    <div className={styles.calc}>
      <div className={styles.fields}>
        {flavours.length > 1 && (
          <label htmlFor={`${id}-f`}>Flavour
            <select id={`${id}-f`} value={index} onChange={(event) => setIndex(Number(event.target.value))}>
              {flavours.map((item, i) => <option key={item.label} value={i}>{item.label}</option>)}
            </select>
          </label>
        )}
        <label htmlFor={`${id}-c`}>{`${capital(plural(portion))} a day`}
          <input id={`${id}-c`} type="number" inputMode="numeric" min={1} max={2000} value={cups} onChange={(event) => setCups(Number(event.target.value))} />
        </label>
        <label htmlFor={`${id}-p`}>Your menu price, AED
          <input id={`${id}-p`} type="number" inputMode="decimal" min={0} step={0.5} value={price} onChange={(event) => setPrice(Number(event.target.value))} />
        </label>
      </div>
      <dl className={styles.result} aria-live="polite">
        <div><dt>{`Base in one ${portion}`}</dt><dd>{aed(flavour.cupFils)}</dd></div>
        <div><dt>Base for 30 days</dt><dd>{aed(result.month)}</dd></div>
        <div><dt>{`${capital(plural(pack))} for 30 days`}</dt><dd>{result.packs}</dd></div>
        <div><dt>Share of your menu price</dt><dd>{result.share === null ? "0%" : `${result.share}%`}</dd></div>
      </dl>
      <p className={styles.note}>All figures without VAT. Your menu price is taken with VAT, as guests pay it. Milk, cup and ice are not included.</p>
    </div>
  );
}
