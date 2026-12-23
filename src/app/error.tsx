"use client";

import { useEffect } from "react";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteLink } from "@/components/site/SiteLink";
import { WhatsAppIcon } from "@/components/site/Icons";
import { SITE_FACTS } from "@/content/site-facts";
import styles from "./not-found.module.css";

// Without this a crash shows Next.js's own screen: no header, no way to reach
// us. An order half-finished is exactly when someone needs WhatsApp.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[site] render failed", error.digest ?? error.message);
    // The one event that does not go through trackEvent. Whatever just crashed
    // may be a module trackEvent imports, and the boundary has to stand even then.
    const layer = ((window as { dataLayer?: unknown[] }).dataLayer ??= []);
    layer.push({ event: "page_error", page_path: window.location.pathname, digest: error.digest });
  }, [error]);

  const whatsapp = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent("Hello The Base, the website showed an error and I could not finish.")}`;

  return (
    <div className="tbb">
      <SiteHeader />
      <main id="main" className={styles.page}>
        <section className={styles.content}>
          <h1 className={styles.title}>Something went wrong</h1>
          <p>
            The page did not load. Nothing you entered was sent. Try again, or message us
            and we will take the order ourselves.
          </p>
          <p className={styles.actions}>
            <button type="button" onClick={reset} className="ds-btn-primary">Try again</button>
            <a href={whatsapp} className="ds-btn-secondary" target="_blank" rel="noopener noreferrer" data-location="error_page">
              <WhatsAppIcon /> Ask on WhatsApp
            </a>
          </p>
          <p>
            Or start again from <SiteLink href="/" className="ds-link">the home page</SiteLink>
            {" "}or <SiteLink href="/shop" className="ds-link">the shop</SiteLink>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
