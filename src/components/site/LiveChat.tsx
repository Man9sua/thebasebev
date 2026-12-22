"use client";

import { useEffect } from "react";

/**
 * The Odoo live chat bubble.
 *
 * Two scripts, in order and never in parallel: the loader defines
 * `odoo.__session_info__` for channel 1, and the embed bundle reads it. Loaded
 * from the same Odoo that receives the site's leads, so a chat and a form
 * land in the same place.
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
const LOAD_DELAY_MS = 3000;
const INTERACTION_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;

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

function whenIdle(load: () => void) {
  let done = false;
  const run = () => {
    if (done) return;
    done = true;
    window.clearTimeout(timer);
    INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, run));
    load();
  };
  const timer = window.setTimeout(run, LOAD_DELAY_MS);
  INTERACTION_EVENTS.forEach((type) => window.addEventListener(type, run, { once: true, passive: true }));
  return () => {
    done = true;
    window.clearTimeout(timer);
    INTERACTION_EVENTS.forEach((type) => window.removeEventListener(type, run));
  };
}

export function LiveChat() {
  useEffect(() => {
    if (!PRODUCTION_HOSTS.has(window.location.hostname)) return;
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
