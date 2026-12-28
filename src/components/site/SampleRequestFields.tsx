"use client";

import { useEffect, useMemo, useState } from "react";
import { countryCodeFromPath } from "@/lib/country-paths";
import { BUSINESS_TYPES, composeSampleMessage, CUPS_A_DAY, sampleBusinessNote, type SampleLine } from "@/lib/sample-request";
import { MARKETS } from "@/lib/site-config";
import styles from "./SampleRequestForm.module.css";

/**
 * The part of the sample request a visitor chooses rather than types.
 *
 * The lead pipeline reads one message per form (the first non-empty `text` it
 * finds), so the chosen lines and the free note are composed into a single
 * hidden `text` value here instead of being separate fields. The visible
 * textarea carries no name for the same reason.
 *
 * A line page links here as /samples?line=matcha, which preselects that chip,
 * and the country starts on the market of the path the visitor came in on so
 * most people never touch the field. Both are read on the client because the
 * form itself is static markup rendered on the server.
 */
export function SampleRequestFields({ lines }: { lines: readonly SampleLine[] }) {
  const [picked, setPicked] = useState<readonly string[]>([]);
  const [note, setNote] = useState("");
  const [country, setCountry] = useState("");
  const [business, setBusiness] = useState("");
  const [cups, setCups] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const asked = params.get("line");
    const flavours = params.get("flavours")?.split(",").map((item) => item.trim().slice(0, 40)).filter(Boolean).slice(0, 3);
    const code = countryCodeFromPath(window.location.pathname);
    const market = MARKETS.find((entry) => entry.code === code.toUpperCase());
    /* eslint-disable react-hooks/set-state-in-effect -- reading the query string once after hydration */
    if (asked && lines.some((line) => line.slug === asked)) setPicked([asked]);
    if (flavours?.length) setNote(`Flavours: ${flavours.join(", ")}`);
    if (market) setCountry(market.name);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [lines]);

  const message = useMemo(
    () => composeSampleMessage(lines, picked, [sampleBusinessNote(business, cups), note.trim()].filter(Boolean).join("\n")),
    [lines, picked, note, business, cups],
  );

  const toggle = (slug: string) =>
    setPicked((current) =>
      current.includes(slug) ? current.filter((entry) => entry !== slug) : [...current, slug],
    );

  return (
    <>
      <fieldset className={styles.lines}>
        <legend className={styles.linesLegend}>Lines to taste</legend>
        <div className={styles.chips}>
          {lines.map((line) => (
            <button
              key={line.slug}
              type="button"
              className={styles.chip}
              aria-pressed={picked.includes(line.slug)}
              onClick={() => toggle(line.slug)}
            >
              {line.name}
            </button>
          ))}
        </div>
      </fieldset>

      <label className={styles.field}>
        <span>Your business</span>
        <select name="business-type" value={business} onChange={(event) => setBusiness(event.target.value)} required>
          <option value="" disabled>Choose</option>
          {BUSINESS_TYPES.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>

      {/* What a specialist can ask later stays folded: the visible form is the lines, the business and the contacts. */}
      <details className={styles.more} open={Boolean(note)}>
        <summary>Add details (optional)</summary>
        <label className={styles.field}>
          <span>Cups a day</span>
          <select name="cups-a-day" value={cups} onChange={(event) => setCups(event.target.value)}>
            <option value="">Choose</option>
            {CUPS_A_DAY.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className={styles.field}>
          <span>Anything else</span>
          <textarea name="samplerequestfields-flavours-your-city-how"
            rows={3}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Flavours, your city, how many outlets."
          />
        </label>
        <label className={styles.field}>
          <span>Country</span>
          <input
            name="country"
            type="text"
            autoComplete="country-name"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
          />
        </label>
      </details>

      <input type="hidden" name="text" value={message} />
    </>
  );
}
