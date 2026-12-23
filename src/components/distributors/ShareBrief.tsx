"use client";

import { useState } from "react";
import styles from "./DistributorsPage.module.css";

/** A distributor rarely decides alone. This puts the whole offer into one message for the others. */
export function ShareBrief({ text }: { text: string }) {
  const [note, setNote] = useState("");
  async function share() {
    const full = `${text}\n${window.location.origin}${window.location.pathname}`;
    if (window.matchMedia("(pointer: coarse)").matches && typeof navigator.share === "function") {
      try { await navigator.share({ text: full }); return; }
      catch (reason) { if (reason instanceof DOMException && reason.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(full); setNote("Copied. Paste it in WhatsApp or email."); }
    catch { window.prompt("Copy this text", full); }
  }
  return (
    <>
      <button type="button" className={styles.share} onClick={() => void share()}>Send this to your team</button>
      <p className={styles.note} role="status">{note}</p>
    </>
  );
}
