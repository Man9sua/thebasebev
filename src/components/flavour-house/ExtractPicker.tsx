"use client";

import { useId, useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import type { ExtractGroup } from "./flavour-house-data";
import styles from "./ExtractPicker.module.css";

// Same shape as the flavour picker on line pages: the chosen group and its
// three numbers on the left, the groups to choose from on the right.
export function ExtractPicker({ groups, act, dark }: { groups: readonly ExtractGroup[]; act: string; dark: string }) {
  const name = useId();
  const [chosen, setChosen] = useState(groups[0].id);
  const group = groups.find((item) => item.id === chosen) ?? groups[0];

  return (
    <div className={styles.picker}>
      <div className={styles.show} style={{ background: group.colour }}>
        <div key={group.id} className={styles.swatch}>
          <p className={styles.big}>{group.label}</p>
          <ul className={styles.items}>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        <dl className={styles.numbers}>
          <div><dt>extracts</dt><dd>{group.items.length}</dd></div>
          <div><dt>formats</dt><dd>{group.formats}</dd></div>
          <div><dt>drinks</dt><dd>{group.use}</dd></div>
        </dl>
      </div>

      <div className={styles.choose}>
        <h3>{group.label}</h3>
        <p className={styles.note}>{group.note}</p>
        <p className={styles.delivery}>Samples and specifications on request</p>

        <fieldset className={styles.options}>
          <legend className="tbb-visually-hidden">Extract group</legend>
          {groups.map((item) => (
            <div key={item.id} className={styles.option} data-chosen={item.id === chosen || undefined}>
              <label>
                <input type="radio" name={name} value={item.id} checked={item.id === chosen} onChange={() => setChosen(item.id)} />
                <span className={styles.label}>{item.label}</span>
                <span className={styles.count}>{item.items.length}</span>
              </label>
              <span className={styles.formats}>{item.formats}</span>
            </div>
          ))}
        </fieldset>

        <div className={styles.buy}>
          <SiteLink href="/request-samples" className={`${act} ${dark}`} data-location="flavour_house_picker">Request samples</SiteLink>
          <SiteLink href="/rnd#rnd-form" className={`${act} ${styles.ghost}`} data-location="flavour_house_picker">Send a brief</SiteLink>
        </div>
        <p className={styles.small}>Halal, HACCP, ISO 22000 and BRCGS certified production.</p>
      </div>
    </div>
  );
}
