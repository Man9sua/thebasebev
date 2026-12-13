"use client";

import { useEffect } from "react";

// Blog articles link to /contacts?topic=<article title>. The request field is
// filled with that topic so the visitor does not have to retype it.
export function ContactPrefill() {
  useEffect(() => {
    const topic = new URLSearchParams(window.location.search).get("topic")?.trim().slice(0, 160);
    if (!topic) return;
    const field = document.querySelector<HTMLTextAreaElement>('textarea[name="text"]');
    if (field && !field.value) field.value = `About: ${topic}\n`;
  }, []);
  return null;
}
