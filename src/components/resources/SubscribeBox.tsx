"use client";

import { useState, type FormEvent } from "react";
import { getFirstTouchAttribution } from "@/components/forms/first-touch";
import { isTimeout, LEAD_TIMEOUT_MS, timeoutSignal } from "@/lib/fetch-timeout";
import { defaultFormName } from "@/lib/lead-forms";
import { LEAD_HONEYPOT_FIELD } from "@/lib/leads";
import styles from "./SubscribeBox.module.css";

type Status = "idle" | "sending" | "done" | "error";

/**
 * Email signup for the blog. It goes through the same /api/leads pipeline as
 * every other form, marked as formType "newsletter", so Odoo can move it to the
 * Newsletter mailing list instead of the sales pipeline.
 */
export function SubscribeBox({ variant = "side" }: { variant?: "side" | "band" }) {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const honeypot = new FormData(form).get(LEAD_HONEYPOT_FIELD);
    const address = email.trim();
    setStatus("sending");
    setError("");

    try {
      const response = await fetch("/api/leads", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...getFirstTouchAttribution(),
          name: address,
          email: address,
          formType: "newsletter",
          formName: defaultFormName("newsletter"),
          message: "Newsletter signup from the blog",
          consent,
          [LEAD_HONEYPOT_FIELD]: typeof honeypot === "string" ? honeypot : "",
          submissionPage: window.location.href,
          clientTimestamp: new Date().toISOString(),
        }),
        signal: timeoutSignal(LEAD_TIMEOUT_MS),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok || body?.ok !== true) {
        throw new Error(typeof body?.message === "string" ? body.message : "Something went wrong. Please try again.");
      }
      setStatus("done");
    } catch (failure) {
      setStatus("error");
      setError(isTimeout(failure)
        ? "The network is slow. Your email may still have reached us, so there is no need to send it twice."
        : failure instanceof Error ? failure.message : "Something went wrong. Please try again.");
    }
  }

  if (status === "done") {
    return (
      <section className={styles.box} data-variant={variant} aria-live="polite">
        <h2>You are on the list</h2>
        <p>New recipes and bar fixes will come to {email.trim()}. You can unsubscribe from any email.</p>
      </section>
    );
  }

  return (
    <section className={styles.box} data-variant={variant} aria-labelledby={`subscribe-${variant}`}>
      <div className={styles.copy}>
        <h2 id={`subscribe-${variant}`}>New recipes by email</h2>
        <p>Tested recipes with exact doses and bar fixes from our lab. No spam.</p>
      </div>
      <form className={styles.form} onSubmit={submit}>
        <label className={styles.field}>
          <span className="tbb-visually-hidden">Email</span>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            placeholder="you@cafe.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <input
          type="text"
          name={LEAD_HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="new-password"
          aria-hidden="true"
          className={styles.trap}
          defaultValue=""
        />
        <label className={styles.consent}>
          <input type="checkbox" name="consent" required checked={consent} onChange={(event) => setConsent(event.target.checked)} />
          <span>I agree to receive emails from The Base and can unsubscribe at any time.</span>
        </label>
        <button type="submit" className={styles.button} disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Subscribe"}
        </button>
        {status === "error" && <p className={styles.error} role="alert">{error}</p>}
      </form>
    </section>
  );
}
