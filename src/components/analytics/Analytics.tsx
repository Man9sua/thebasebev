"use client";

import { useEffect, useSyncExternalStore } from "react";
import { consentSnapshot, serverConsentSnapshot, subscribeConsent } from "@/lib/consent";
import { trackContactClick } from "@/lib/tracking";
import { whenIdle } from "@/lib/when-idle";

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
// Microsoft Clarity (session recordings and heatmaps). Loads only after the
// visitor allows analytics; form fields stay masked (Clarity's default).
// The company project "The Base" in Clarity; build env may override it.
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID?.trim() || "100lyj6k2h3";

function loadClarity(window: AnalyticsWindow & { clarity?: ((...args: unknown[]) => void) & { q?: unknown[] } }) {
  if (!/^[a-z0-9]{6,16}$/i.test(CLARITY_ID) || document.getElementById("thebase-clarity")) return;
  window.clarity ??= Object.assign((...args: unknown[]) => { (window.clarity!.q ??= []).push(args); }, { q: [] as unknown[] });
  whenIdle(() => appendScript(`https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`, "thebase-clarity"));
}

function appendScript(src: string, id: string) {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.src = src;
  document.head.append(script);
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

  // GTM is fetched after the first interaction or 3 s (whenIdle). Consent
  // defaults and dataLayer events pushed before that are queued and replayed by
  // GTM when it loads.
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
    if (consent.analytics) loadClarity(window as AnalyticsWindow);
  }, [consent]);

  return null;
}
