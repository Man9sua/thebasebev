"use client";

import { usePathname } from "next/navigation";
import { SITE_FACTS } from "@/content/site-facts";
import { SITE_ORIGIN } from "@/lib/site-paths";
import styles from "./FloatingWhatsApp.module.css";

// Export and distributor pages go to the export desk; everything else to UAE sales.
const EXPORT_ROUTES = /^\/(?:distributors|find-your-distributor|export)(?:\/|$)/;
// Checkout and the order page carry their own WhatsApp button.
const HIDDEN_ROUTES = /^\/(?:checkout|order)(?:\/|$)/;

function route(pathname: string) {
  const match = /^\/([a-z]{2})(?=\/|$)/.exec(pathname);
  return {
    country: match ? match[1] : "ae",
    rest: match ? pathname.slice(match[0].length) || "/" : pathname,
  };
}

export function whatsappTarget(pathname: string) {
  const { country, rest } = route(pathname);
  return EXPORT_ROUTES.test(rest) || country !== "ae" ? SITE_FACTS.exportWhatsapp : SITE_FACTS.whatsapp;
}

export function FloatingWhatsApp() {
  const pathname = usePathname() || "/";
  if (HIDDEN_ROUTES.test(route(pathname).rest)) return null;
  const target = whatsappTarget(pathname);

  // The message is built at click time so it carries the current title and SKU.
  const open = (event: React.MouseEvent<HTMLAnchorElement>) => {
    const node = document.querySelector<HTMLElement>("[data-sku]");
    const sku = node?.dataset.sku;
    const title = node?.dataset.skuName || document.title.replace(/\s*\|\s*The Base\s*$/i, "");
    const page = new URL(`${SITE_ORIGIN}${pathname}`);
    page.searchParams.set("utm_source", "whatsapp");
    page.searchParams.set("utm_medium", "floating_button");
    page.searchParams.set("utm_campaign", "site_chat");
    const text = [`Hello The Base, I have a question about ${title}.`, sku ? `SKU: ${sku}` : "", page.toString()].filter(Boolean).join("\n");
    event.currentTarget.href = `${target.href}?text=${encodeURIComponent(text)}`;
  };

  return (
    <a
      className={/^\/shop(?:\/|$)/.test(route(pathname).rest) ? `${styles.button} ${styles.raised}` : styles.button}
      href={target.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={open}
      data-location="floating"
      aria-label="Ask on WhatsApp"
    >
      <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
        <path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.2-.3-.2-.5-.3Z" />
      </svg>
    </a>
  );
}
