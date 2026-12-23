"use client";

import { useEffect, useMemo, useState } from "react";
import { countryCodeFromPath } from "@/lib/country-paths";
import { composeSampleMessage, type SampleLine } from "@/lib/sample-request";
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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const asked = params.get("line");
    const code = countryCodeFromPath(window.location.pathname);
    const market = MARKETS.find((entry) => entry.code === code.toUpperCase());
    /* eslint-disable react-hooks/set-state-in-effect -- reading the query string once after hydration */
    if (asked && lines.some((line) => line.slug === asked)) setPicked([asked]);
    if (market) setCountry(market.name);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [lines]);

  const message = useMemo(
    () => composeSampleMessage(lines, picked, note),
    [lines, picked, note],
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
        <span>Anything else</span>
        <textarea
          rows={3}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Flavours, your city, the kind of venue, how many outlets."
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

      <input type="hidden" name="text" value={message} />
    </>
  );
}
