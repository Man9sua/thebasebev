"use client";

import { useEffect } from "react";

/**
 * The root layout renders <html lang="en"> for the whole site. This names the real language of a
 * translated page, so a screen reader picks the right voice. Direction stays on the page wrapper:
 * `dir` on the document would flip the shared chrome too.
 */
export function DocumentLanguage({ lang }: { lang: string }) {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.lang;
    root.lang = lang;
    return () => { root.lang = previous || "en"; };
  }, [lang]);
  return null;
}
