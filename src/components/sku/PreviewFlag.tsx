"use client";

import { useEffect } from "react";

// ?preview=1 marks the page so editors see photo placeholders and empty fields; visitors never do.
export function PreviewFlag() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get("preview") === "1") document.documentElement.dataset.preview = "1";
  }, []);
  return null;
}
