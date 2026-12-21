/**
 * What the site is allowed to load, listed once.
 *
 * It ships as Content-Security-Policy-Report-Only: the browser enforces
 * nothing and posts a report to /api/csp-report instead, so we learn what a
 * real policy would break before it breaks a checkout. Every origin here is
 * one the site already uses; anything new that shows up in the reports is
 * either something we added and forgot, or something we did not add at all,
 * which is the point of running this.
 *
 * GTM is the loose end. A tag added in the GTM console tomorrow loads from an
 * origin not listed here, and the report is how we find out, so read the
 * reports before turning enforcement on.
 */

const GOOGLE_TAGS = ["https://www.googletagmanager.com"];
const GOOGLE_ANALYTICS = [
  "https://www.google-analytics.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
];
const GOOGLE_ADS = [
  "https://www.google.com",
  "https://www.googleadservices.com",
  "https://googleads.g.doubleclick.net",
  "https://*.g.doubleclick.net",
];
// Embedded checkout: the script, the frames it opens and the calls it makes.
const STRIPE = ["https://js.stripe.com", "https://checkout.stripe.com", "https://api.stripe.com"];
// The delivery pin: tiles and reverse geocoding.
const OPENSTREETMAP = ["https://tile.openstreetmap.org", "https://nominatim.openstreetmap.org"];

const DIRECTIVES: Record<string, string[]> = {
  "default-src": ["'self'"],
  "base-uri": ["'self'"],
  "object-src": ["'none'"],
  "frame-ancestors": ["'self'"],
  "form-action": ["'self'"],
  // Next.js inlines its hydration payload, and the pages are static, so there
  // is no per-request nonce to give it.
  "script-src": ["'self'", "'unsafe-inline'", ...GOOGLE_TAGS, ...GOOGLE_ANALYTICS, ...GOOGLE_ADS, "https://js.stripe.com"],
  "style-src": ["'self'", "'unsafe-inline'"],
  "img-src": ["'self'", "data:", "blob:", ...GOOGLE_TAGS, ...GOOGLE_ANALYTICS, ...GOOGLE_ADS, "https://tile.openstreetmap.org"],
  "font-src": ["'self'", "data:"],
  "connect-src": ["'self'", ...GOOGLE_TAGS, ...GOOGLE_ANALYTICS, ...GOOGLE_ADS, ...STRIPE, ...OPENSTREETMAP],
  "frame-src": ["'self'", ...STRIPE, "https://www.youtube-nocookie.com", ...GOOGLE_TAGS, "https://td.doubleclick.net"],
  "worker-src": ["'self'", "blob:"],
  "media-src": ["'self'"],
};

export const CSP_REPORT_PATH = "/api/csp-report";

export const CONTENT_SECURITY_POLICY_REPORT_ONLY = [
  ...Object.entries(DIRECTIVES).map(([directive, sources]) => `${directive} ${sources.join(" ")}`),
  `report-uri ${CSP_REPORT_PATH}`,
].join("; ");
