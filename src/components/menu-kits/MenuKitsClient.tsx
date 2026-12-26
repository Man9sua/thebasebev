"use client";

import { useEffect, useState } from "react";
import styles from "./MenuKitsPage.module.css";

const WHATSAPP = "https://wa.me/971529660133";

/** Opens the Stripe payment page for one kit. */
export function BuyKitButton({ kit, label, dark = true }: { kit: string; label: string; dark?: boolean }) {
  const [state, setState] = useState<"idle" | "busy" | "error">("idle");
  async function buy() {
    setState("busy");
    try {
      const response = await fetch("/api/menu-kits/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kit }) });
      const data = await response.json() as { ok: boolean; url?: string };
      if (data.ok && data.url) { window.location.assign(data.url); return; }
    } catch { /* shown below */ }
    setState("error");
  }
  return (
    <span className={styles.buyWrap}>
      <button type="button" className={`${styles.btn} ${dark ? styles.dark : styles.light}`} onClick={buy} disabled={state === "busy"}>
        {state === "busy" ? "Opening payment…" : label}
      </button>
      {state === "error" && <span className={styles.err} role="alert">Payment did not open. <a href={`${WHATSAPP}?text=${encodeURIComponent(`I want to buy the ${kit} menu kit`)}`}>Buy on WhatsApp</a></span>}
    </span>
  );
}

/** After payment Stripe sends the buyer back with ?session_id=…: the download appears here. */
export function KitDownload() {
  const [session, setSession] = useState<string | null>(null);
  const [state, setState] = useState<"checking" | "ready" | "pending" | "invalid">("checking");
  const [title, setTitle] = useState("");
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("session_id");
    if (!id) return;
    let tries = 0;
    const check = async () => {
      setSession(id);
      try {
        const response = await fetch(`/api/menu-kits/download?check=1&session_id=${encodeURIComponent(id)}`);
        if (response.ok) { const data = await response.json() as { title: string }; setTitle(data.title); setState("ready"); return; }
        if (response.status === 402 && tries++ < 5) { setState("pending"); setTimeout(check, 2000); return; }
        setState(response.status === 402 ? "pending" : "invalid");
      } catch { setState("invalid"); }
    };
    void check();
  }, []);
  if (!session) return null;
  const href = `/api/menu-kits/download?session_id=${encodeURIComponent(session)}`;
  return (
    <section className={styles.download} id="download" aria-live="polite">
      {state === "ready" && <>
        <h2>Thank you. Your {title} is ready</h2>
        <p>Download the PDF now. This page works as your link: bookmark it to download the file again.</p>
        <a className={`${styles.btn} ${styles.dark}`} href={href} download>Download PDF</a>
      </>}
      {state === "checking" && <p>Checking your payment…</p>}
      {state === "pending" && <p>Your payment is still being confirmed. Refresh this page in a minute.</p>}
      {state === "invalid" && <p>We could not find this payment. Write to us on <a href={WHATSAPP}>WhatsApp</a> or sales@thebasebev.com with your receipt and we will send the file.</p>}
    </section>
  );
}
