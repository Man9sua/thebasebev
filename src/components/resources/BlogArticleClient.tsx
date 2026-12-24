"use client";

import { useEffect, useState } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import styles from "./BlogArticlePage.module.css";

export function BlogShare({ url, title }: { url: string; title: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className={styles.share} aria-label="Share this article">
      <a
        className={styles.shareButton}
        href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
        target="_blank"
        rel="noreferrer noopener"
      >
        WhatsApp
      </a>
      <button type="button" className={styles.shareButton} onClick={copy}>
        {copied ? "Link copied" : "Copy link"}
      </button>
    </div>
  );
}

// Mobile only (see CSS): appears once the reader has scrolled past the first screen.
// It leads to the article's first product; an article without a product shows no bar.
export function BlogStickySamples({ href, label }: { href: string; label: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className={styles.stickySamples} data-visible={visible} aria-hidden={!visible}>
      <SiteLink href={href} className={styles.stickySamplesButton} tabIndex={visible ? 0 : -1}>
        {label}
      </SiteLink>
    </div>
  );
}
