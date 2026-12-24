"use client";

import { useEffect } from "react";

import { whenIdle } from "@/lib/when-idle";

/**
 * The Odoo live chat bubble.
 *
 * Two scripts, in order and never in parallel: the loader defines
 * `odoo.__session_info__` for channel 1, and the embed bundle reads it. Loaded
 * from the same Odoo that receives the site's leads, so a chat and a form
 * land in the same place.
 *
 * Not on phones, where WhatsApp is the one floating button.
 *
 * It waits for the first interaction, or three seconds, the way the analytics
 * loader does: the bubble is worth nothing in the first paint and the bundle
 * is large enough to be felt on a phone.
 */
const ODOO_ORIGIN = "https://odoo.thebasebev.com";
const LIVE_CHAT_SCRIPTS = [
  `${ODOO_ORIGIN}/im_livechat/loader/1`,
  `${ODOO_ORIGIN}/im_livechat/assets_embed.js`,
];
const PRODUCTION_HOSTS = new Set(["thebasebev.com", "www.thebasebev.com"]);

function appendScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.addEventListener("load", () => resolve(), { once: true });
    script.addEventListener("error", () => reject(new Error(src)), { once: true });
    document.head.append(script);
  });
}

export function LiveChat() {
  useEffect(() => {
    if (!PRODUCTION_HOSTS.has(window.location.hostname)) return;
    // Phones get the WhatsApp button only: two floating buttons covered text and the main button (B2B audit, 24 Dec 2026).
    if (window.matchMedia("(max-width: 767px)").matches) return;
    return whenIdle(() => {
      void LIVE_CHAT_SCRIPTS.reduce(
        (chain, src) => chain.then(() => appendScript(src)),
        Promise.resolve(),
      ).then(() => {
        // The WhatsApp button shares this corner on a phone; it moves up only
        // once the bubble is actually on its way in.
        document.documentElement.dataset.livechat = "on";
      }).catch(() => {
        // Odoo unreachable: the site keeps its own forms and WhatsApp.
      });
    });
  }, []);

  return null;
}
