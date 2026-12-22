"use client";

import { useEffect } from "react";

/**
 * The Arabic pages live under the one root layout, which renders
 * <html lang="en"> for the whole site, so a screen reader announces Arabic
 * text with an English voice. This corrects the language on the document
 * element and puts it back when the visitor leaves for an English page.
 *
 * Only the language: the page is already laid out right to left by its own
 * wrapper, and `dir="rtl"` on the document element flips the shared chrome
 * that the rest of the site renders in that document, which pushes the page
 * sideways into a horizontal scroll.
 */
export function ArabicDocumentLanguage() {
  useEffect(() => {
    const root = document.documentElement;
    const previousLang = root.lang;
    root.lang = "ar";
    return () => {
      root.lang = previousLang || "en";
    };
  }, []);

  return null;
}
