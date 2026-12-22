"use client";

import { useEffect, useSyncExternalStore } from "react";
import { consentSnapshot, serverConsentSnapshot, subscribeConsent } from "@/lib/consent";
import { trackContactClick } from "@/lib/tracking";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

const PRODUCTION_HOSTS = new Set(["thebasebev.com", "www.thebasebev.com"]);

// The Base's own GTM container, in the company's Tag Manager account: it carries
// the GA4 tag for the company's own property and the Google Ads conversion tags.
// The container the Tilda export shipped (GTM-WPRV8CZ2) belongs to an account
// the company has no access to, so its data was unreadable and its tags
// uneditable. Build-time env overrides this; the literal keeps tracking alive
// when CI does not provide the variable.
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-P99PF655";
const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() || "";

function appendScript(src: string, id: string) {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.append(script);
}

// GTM is fetched after the first interaction or 3 s, whichever comes first, so it
// never competes with the page's own JS. Consent defaults and dataLayer events
// pushed before that are queued and replayed by GTM when it loads.
const LOAD_DELAY_MS = 3000;
const INTERACTION_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;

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
}

function gtagFor(window: AnalyticsWindow) {
  const layer = (window.dataLayer = window.dataLayer ?? []);
  if (!window.gtag) {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      layer.push(arguments);
    };
  }
  return window.gtag;
}

let bootstrapped = false;

// Consent Mode v2, advanced: the container always loads with everything denied,
// so Google gets cookieless pings until the visitor chooses.
function bootstrap(window: AnalyticsWindow) {
  if (bootstrapped) return;
  bootstrapped = true;

  const gtag = gtagFor(window);
  gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    wait_for_update: 500,
  });
  gtag("set", "ads_data_redaction", true);
  gtag("set", "url_passthrough", true);

  const gtmId = GTM_ID;
  const gaId = GA_ID;

  if (gtmId && /^GTM-[A-Z0-9]+$/i.test(gtmId)) {
    window.dataLayer?.push({ "gtm.start": Date.now(), event: "gtm.js" });
    whenIdle(() =>
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`, "thebase-gtm"),
    );
    return;
  }

  if (gaId && /^G-[A-Z0-9]+$/i.test(gaId)) {
    gtag("js", new Date());
    gtag("config", gaId);
    whenIdle(() => appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`, "thebase-ga4"));
  }
}

export function Analytics() {
  const consent = useSyncExternalStore(subscribeConsent, consentSnapshot, serverConsentSnapshot);

  useEffect(() => {
    if (!PRODUCTION_HOSTS.has(window.location.hostname.toLowerCase())) return;
    bootstrap(window as AnalyticsWindow);
    document.addEventListener("click", trackContactClick, { capture: true });
    return () => document.removeEventListener("click", trackContactClick, { capture: true });
  }, []);

  useEffect(() => {
    if (!consent || !PRODUCTION_HOSTS.has(window.location.hostname.toLowerCase())) return;
    const gtag = gtagFor(window as AnalyticsWindow);
    gtag("consent", "update", {
      analytics_storage: consent.analytics ? "granted" : "denied",
      ad_storage: consent.marketing ? "granted" : "denied",
      ad_user_data: consent.marketing ? "granted" : "denied",
      ad_personalization: consent.marketing ? "granted" : "denied",
    });
  }, [consent]);

  return null;
}
