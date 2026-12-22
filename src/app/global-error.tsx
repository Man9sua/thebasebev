"use client";

import { useEffect } from "react";
import { SITE_FACTS } from "@/content/site-facts";

// error.tsx renders inside the layout; if the layout itself is what failed,
// this is all that is left, so it carries no imports of ours beyond the number.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[site] layout failed", error.digest ?? error.message);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", color: "#111", background: "#fff" }}>
        <main id="main" style={{ maxWidth: 560, margin: "0 auto", padding: "15vh 24px 24px" }}>
          <h1 style={{ fontSize: 28, margin: "0 0 12px" }}>Something went wrong</h1>
          <p style={{ margin: "0 0 20px", fontSize: 17, lineHeight: 1.6, color: "#555" }}>
            The page did not load. Nothing you entered was sent. Try again, or message us
            and we will take the order ourselves.
          </p>
          <p style={{ display: "flex", flexWrap: "wrap", gap: 12, margin: 0 }}>
            <button
              type="button"
              onClick={reset}
              style={{ padding: "14px 24px", border: 0, borderRadius: 999, background: "#c20f15", color: "#fff", font: "inherit", fontWeight: 600, cursor: "pointer" }}
            >
              Try again
            </button>
            <a
              href={SITE_FACTS.whatsapp.href}
              target="_blank"
              rel="noopener noreferrer"
              style={{ padding: "14px 24px", border: "1.5px solid #111", borderRadius: 999, color: "#111", font: "inherit", fontWeight: 600, textDecoration: "none" }}
            >
              Ask on WhatsApp
            </a>
          </p>
        </main>
      </body>
    </html>
  );
}
