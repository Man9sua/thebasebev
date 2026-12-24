"use client";

import { useSyncExternalStore } from "react";
import styles from "./TastingRecipe.module.css";

const never = () => () => {};

/** Shown only after a showroom booking: something useful before the visit. */
export function TastingRecipe() {
  const tasting = useSyncExternalStore(never, () => new URLSearchParams(window.location.search).get("for") === "tasting", () => false);
  if (!tasting) return null;
  return (
    <section className={styles.recipe} aria-labelledby="tasting-recipe">
      <h2 id="tasting-recipe">One recipe before you come: Hot Matcha Latte, 8 oz</h2>
      <p>20 g of Matcha Classic base, 200 ml of milk. Steam together to 65 °C and froth.</p>
      <p>You will make it yourself at our bar. Bring your menu.</p>
    </section>
  );
}
