"use client";

import { useEffect, useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "./ContactPage.module.css";

// One lead form for the whole site. The request type goes to the lead API as
// "product" (same field the old Tilda popups used), so leads keep their routing.
export const REQUEST_TYPES = [
  { key: "order", label: "Order" },
  { key: "existing-order", label: "Existing order" },
  { key: "other", label: "Other" },
] as const;

type RequestKey = (typeof REQUEST_TYPES)[number]["key"];

/**
 * Types this form used to carry, each of which now has a page that asks the
 * right questions. Links around the site point at those pages directly, but an
 * old bookmark or a legacy redirect can still arrive with ?type= set to one, so
 * we send the visitor on rather than dropping them on a form that cannot help.
 */
const MOVED: Readonly<Record<string, { href: string; label: string }>> = {
  samples: { href: "/request-samples", label: "Request free samples" },
  rnd: { href: "/rnd", label: "Develop a flavour with our lab" },
  "private-label": { href: "/private-labeling", label: "Private label" },
  distribution: { href: "/distributors", label: "Become a distributor" },
  showroom: { href: "/showroom", label: "Book a showroom tasting" },
};

const PLACEHOLDERS: Record<RequestKey, string> = {
  order: "Products, packs and quantities, delivery address.",
  "existing-order": "What you would like to know about the order.",
  other: "Tell us what you need.",
};

function isRequestKey(value: string | null): value is RequestKey {
  return REQUEST_TYPES.some((type) => type.key === value);
}

export function ContactRequestFields() {
  const [type, setType] = useState<RequestKey>("order");
  const [request, setRequest] = useState("");
  const [orderNumber, setOrderNumber] = useState("");
  const [moved, setMoved] = useState<(typeof MOVED)[string] | null>(null);

  // /contacts?type=order preselects the request type; blog links pass ?topic=.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("type");
    const topic = params.get("topic")?.trim().slice(0, 160);
    const sku = params.get("sku")?.trim().slice(0, 80);
    /* eslint-disable react-hooks/set-state-in-effect -- reading the query string once after hydration */
    if (isRequestKey(requested)) setType(requested);
    else if (requested && MOVED[requested]) setMoved(MOVED[requested]);
    if (topic || sku) setRequest([topic && `About: ${topic}`, sku && `SKU: ${sku}`].filter(Boolean).join("\n") + "\n");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const label = REQUEST_TYPES.find((item) => item.key === type)?.label ?? "Order";
  const existing = type === "existing-order";

  const message = [
    existing && orderNumber.trim() ? `Order number: ${orderNumber.trim()}` : "",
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

      {moved && (
        <p className={styles.moved} role="status">
          That request has a page of its own now:{" "}
          <SiteLink href={moved.href} className="ds-link">{moved.label}</SiteLink>.
        </p>
      )}

      {existing && (
        <label className={styles.field}>
          <span>Order number</span>
          <input
            name="order-number"
            type="text"
            autoComplete="off"
            required
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            placeholder="From your confirmation email or invoice"
          />
        </label>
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
