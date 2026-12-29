"use client";

import { useState } from "react";
import styles from "./ReorderReminder.module.css";

const WEEKS = [2, 4, 6] as const;
const day = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

// After payment: the café says when its stock runs low, we email the same order on that day.
export function ReorderReminder({ sessionId }: { sessionId: string }) {
  const [due, setDue] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function pick(weeks: number) {
    setBusy(true); setError("");
    const response = await fetch("/api/reorder-reminder", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId, weeks }) }).catch(() => null);
    const data = await response?.json().catch(() => null);
    setBusy(false);
    if (response?.ok && data?.ok) setDue(data.due); else setError(data?.error?.message ?? "Something went wrong. Please try again.");
  }

  if (due) return <p className={styles.box} role="status">Done. On {day(due)} we will email you this order with one button to repeat it.</p>;
  return (
    <div className={styles.box}>
      <p>Remind me to order again in</p>
      <div className={styles.choices}>
        {WEEKS.map((weeks) => <button key={weeks} type="button" data-chip disabled={busy} onClick={() => pick(weeks)}>{weeks} weeks</button>)}
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
    </div>
  );
}
