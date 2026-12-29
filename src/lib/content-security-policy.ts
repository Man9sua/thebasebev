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
  "https://analytics.google.com",
  "https://www.google-analytics.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
];
const GOOGLE_ADS = [
  "https://www.google.com",
  "https://www.googleadservices.com",
  "https://googleads.g.doubleclick.net",
  "https://*.g.doubleclick.net",
  // Remarketing lists are sent to the Google domain of the visitor's country.
  "https://www.google.ae",
  "https://www.google.com.sa",
];
// Microsoft Clarity: the tag, its script host and where it sends recordings.
const CLARITY = ["https://www.clarity.ms", "https://*.clarity.ms"];
// Cloudflare Web Analytics: the beacon script and where it reports.
const CLOUDFLARE_INSIGHTS = ["https://static.cloudflareinsights.com"];
const CLOUDFLARE_INSIGHTS_REPORT = ["https://cloudflareinsights.com"];
// Embedded checkout: the script, the frames it opens and the calls it makes.
const STRIPE = ["https://js.stripe.com", "https://checkout.stripe.com", "https://api.stripe.com"];
// The delivery pin: tiles and reverse geocoding.
const OPENSTREETMAP = ["https://tile.openstreetmap.org", "https://nominatim.openstreetmap.org"];
// The live chat bubble: the embed bundle, its avatars and sounds, and the
// socket it keeps open to the Odoo that also receives the site's leads.
const ODOO_LIVE_CHAT = ["https://odoo.thebasebev.com"];
const ODOO_LIVE_CHAT_SOCKET = ["wss://odoo.thebasebev.com"];

const DIRECTIVES: Record<string, string[]> = {
  "default-src": ["'self'"],
  "base-uri": ["'self'"],
  "object-src": ["'none'"],
  "frame-ancestors": ["'self'"],
  "form-action": ["'self'"],
  // Next.js inlines its hydration payload, and the pages are static, so there
  // is no per-request nonce to give it.
  // The live chat bundle compiles its templates at run time (eval in
  // im_livechat/assets_embed.js, seen in the reports on 28 Dec 2026), so an
  // enforced policy without 'unsafe-eval' would break the chat.
  "script-src": ["'self'", "'unsafe-inline'", "'unsafe-eval'", ...GOOGLE_TAGS, ...GOOGLE_ANALYTICS, ...GOOGLE_ADS, "https://js.stripe.com", ...ODOO_LIVE_CHAT, ...CLOUDFLARE_INSIGHTS, ...CLARITY],
  // The live chat loads its own stylesheet.
  "style-src": ["'self'", "'unsafe-inline'", ...ODOO_LIVE_CHAT],
  "img-src": ["'self'", "data:", "blob:", ...GOOGLE_TAGS, ...GOOGLE_ANALYTICS, ...GOOGLE_ADS, "https://tile.openstreetmap.org", ...ODOO_LIVE_CHAT, ...CLARITY],
  "font-src": ["'self'", "data:", ...ODOO_LIVE_CHAT],
  "connect-src": ["'self'", ...GOOGLE_TAGS, ...GOOGLE_ANALYTICS, ...GOOGLE_ADS, ...STRIPE, ...OPENSTREETMAP, ...ODOO_LIVE_CHAT, ...ODOO_LIVE_CHAT_SOCKET, ...CLOUDFLARE_INSIGHTS_REPORT, ...CLARITY],
  // www.google.com frames the showroom map.
  "frame-src": ["'self'", ...STRIPE, "https://www.youtube-nocookie.com", "https://www.google.com", ...GOOGLE_TAGS, "https://td.doubleclick.net"],
  // The live chat starts its worker from a data: URL.
  "worker-src": ["'self'", "blob:", "data:"],
  "media-src": ["'self'", ...ODOO_LIVE_CHAT],
};

export const CSP_REPORT_PATH = "/api/csp-report";

export const CONTENT_SECURITY_POLICY_REPORT_ONLY = [
  ...Object.entries(DIRECTIVES).map(([directive, sources]) => `${directive} ${sources.join(" ")}`),
  `report-uri ${CSP_REPORT_PATH}`,
].join("; ");
