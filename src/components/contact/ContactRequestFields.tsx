"use client";

import { useEffect, useState } from "react";
import styles from "./ContactPage.module.css";

// One lead form for the whole site. The request type goes to the lead API as
// "product" (same field the old Tilda popups used), so leads keep their routing.
export const REQUEST_TYPES = [
  { key: "order", label: "Order" },
  { key: "samples", label: "Samples" },
  { key: "rnd", label: "R&D" },
  { key: "private-label", label: "Private label" },
  { key: "distribution", label: "Distribution" },
  { key: "showroom", label: "Showroom" },
  { key: "existing-order", label: "Existing order" },
] as const;

type RequestKey = (typeof REQUEST_TYPES)[number]["key"];

const SLOTS = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"] as const;

const PLACEHOLDERS: Record<RequestKey, string> = {
  order: "Products, packs and quantities, delivery address.",
  samples: "Which lines or flavours you want to try, and your venue type.",
  rnd: "The drink you want, target cost per cup and timing.",
  "private-label": "Product, pack, monthly volume and your brand market.",
  distribution: "Country, channels you cover and current brands.",
  showroom: "What you would like to taste, number of guests.",
  "existing-order": "Order number and your question.",
};

function tomorrow() {
  return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function isRequestKey(value: string | null): value is RequestKey {
  return REQUEST_TYPES.some((type) => type.key === value);
}

export function ContactRequestFields() {
  const [type, setType] = useState<RequestKey>("order");
  const [request, setRequest] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState<string>(SLOTS[1]);
  const [dateError, setDateError] = useState("");

  // /contacts?type=samples preselects the request type; blog links pass ?topic=.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("type");
    const topic = params.get("topic")?.trim().slice(0, 160);
    const sku = params.get("sku")?.trim().slice(0, 80);
    /* eslint-disable react-hooks/set-state-in-effect -- reading the query string once after hydration */
    if (isRequestKey(requested)) setType(requested);
    if (topic || sku) setRequest([topic && `About: ${topic}`, sku && `SKU: ${sku}`].filter(Boolean).join("\n") + "\n");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const label = REQUEST_TYPES.find((item) => item.key === type)?.label ?? "Order";
  const showroom = type === "showroom";

  const pickDate = (value: string) => {
    const sunday = Boolean(value) && new Date(`${value}T12:00:00`).getDay() === 0;
    setDateError(sunday ? "The showroom is closed on Sunday. Please choose another day." : "");
    setDate(sunday ? "" : value);
  };

  const message = [
    showroom ? `Showroom tasting slot: ${date || "date not chosen"} at ${time}` : "",
    request.trim(),
  ].filter(Boolean).join("\n");

  return (
    <>
      <input type="hidden" name="product" value={label} />
      <input type="hidden" name="text" value={message} />

      <fieldset className={styles.chips}>
        <legend>Request type</legend>
        <div className={styles.chipRow}>
          {REQUEST_TYPES.map((item) => (
            <label key={item.key} className={styles.chip}>
              <input
                type="radio"
                name="request-type"
                value={item.key}
                checked={type === item.key}
                onChange={() => setType(item.key)}
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {showroom && (
        <div className={styles.twoColumns}>
          <label className={styles.field}>
            <span>Tasting date (Mon to Sat)</span>
            <input name="visit-date" type="date" min={tomorrow()} value={date} onChange={(event) => pickDate(event.target.value)} required />
            {dateError && <span role="alert">{dateError}</span>}
          </label>
          <label className={styles.field}>
            <span>Time, Dubai</span>
            <select name="visit-time" value={time} onChange={(event) => setTime(event.target.value)}>
              {SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}
            </select>
          </label>
        </div>
      )}

      <label className={styles.field}>
        <span>Your request</span>
        <textarea
          name="request"
          rows={4}
          required
          value={request}
          onChange={(event) => setRequest(event.target.value)}
          placeholder={PLACEHOLDERS[type]}
        />
      </label>
    </>
  );
}
