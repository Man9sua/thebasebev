# Architecture

A map of the repository for anyone opening it for the first time. The rules
for changing it live in [AGENTS.md](../AGENTS.md) and
[CONTRIBUTING.md](../CONTRIBUTING.md); the detailed contracts live in
[context/](../context/).

## How a request is served

```text
browser
  -> Cloudflare Worker (worker.ts)
       redirects for old Tilda and blog addresses, /ae default country,
       noindex on every host except thebasebev.com, cache and security headers
  -> generated Static Assets fast path for prebuilt pages
  -> OpenNext (Next.js App Router)
       src/app/[[...path]]/page.tsx    every public page except the ones below
       src/app/sa/ar/*                 the Arabic pages for Saudi Arabia
       src/app/checkout                checkout
       src/app/api/*                   leads, Stripe, menu kits, geo, health, CSP reports
```

The catch-all page resolves a path in this order:

1. Product SKU pages (`src/lib/sku-pages.ts`).
2. Pages the site renders itself, listed in `OWN_PAGES` in
   `src/app/[[...path]]/page.tsx`: home, shop, product lines, business pages,
   help, legal, blog, glossary, recipes, tools.
3. Anything left falls back to the preserved Tilda export, rendered by
   `src/components/legacy/LegacyDocument.tsx` from `tilda_export/`.

`/ae` and `/sa` are markets, not languages. `ownMarketOf(path)` tells a page
which market it is in; prices, delivery and contacts follow from it.

## Folders

| Folder | What lives there |
| --- | --- |
| `src/app` | Routes only. Pages stay thin and hand off to components. |
| `src/components/<area>` | One folder per page family (shop, checkout, product-page, help, legal, resources, home, arabic and so on), with its CSS modules beside it. `site/` holds the header, footer and shared controls. |
| `src/lib` | Logic with no markup: routing, pricing, VAT and delivery, checkout, Stripe, leads, Odoo payloads, SEO and structured data, search. |
| `src/data` | Typed data the pages render: product lines, recipes, blog index, redirects, partners. |
| `src/content` | Facts and copy that appear on many pages (`site-facts.ts`, certificates, partners). |
| `content/` | Long-form sources: blog posts, recipe sheets, lab specs, nutrition. |
| `src/i18n` | One JSON dictionary per language. English strings are the keys; `t("...")` looks them up. |
| `src/styles` | Design tokens and the shared design system. Typography rules are in `context/TYPOGRAPHY_CONTRACT.md`. |
| `public/` | Served files: images, PDFs, fonts, legacy Tilda scripts. |
| `tilda_export/` | The original Tilda export. Read only: it is the design and content reference. |
| `workers/` | The small lead relay Workers for staging and production. |
| `integrations/odoo` | The Odoo server action that turns a paid order into a quotation. |
| `migrations/` | D1 schema for the order ledger. |
| `scripts/` | Build helpers, audits and smoke tests (see below). |
| `tests/` | Node test runner suites, run with `npx tsx --test tests/*.test.ts`. |
| `context/`, `docs/` | Contracts, runbooks and decisions. |

## Money and leads

```text
cart (src/lib/cart-store.ts)
  -> quote: src/lib/shop-payment.ts (prices from src/data/shop-prices.json,
     5% VAT per line, delivery from src/lib/uae-terms.ts)
  -> POST /api/checkout/stripe   creates the Stripe session from the same quote
  -> Stripe webhook /api/stripe/webhook
       checks the paid amount against the stored order (src/lib/stripe-paid-order.ts)
  -> Odoo quotation, draft, never confirmed (src/lib/odoo-paid-order.ts)
```

Every public form posts to `/api/leads`. `src/lib/leads.ts` owns the payload
and validation; `src/lib/lead-forms.ts` is the only place Tilda field names are
mapped. First-touch attribution (`utm_source=chatgpt.com` included) is kept in
session storage by `LeadAttributionBridge` and sent with every lead.

Commercial terms that appear in copy (delivery fee, free delivery threshold,
VAT, return window) are defined once, in `src/lib/uae-terms.ts` and
`src/components/help/help-faq.ts`, and pages read them from there.

## Scripts

| Prefix | Use |
| --- | --- |
| `audit-*` | Read-only checks against a URL or the source: SEO parity, crawlers, routes, design, leads, commerce. |
| `smoke-*` | Browser and HTTP smoke tests. Browser runs mock `/api/leads`. |
| `build-*` | Regenerate derived files (images, PDFs, product content) from their sources. |
| `check-*` | Fast source checks used in CI: characters, copy, assets. |

`npm run audit:production-readiness -- <url>` runs the full read-only set.

## Delivery

`main` is production: every merge runs CI (`.github/workflows/ci.yml`) and then
`deploy.yml` publishes the `the-base-production` Worker. Work happens on
`feature/*`, `fix/*`, `migration/*` or `content/*` branches through pull requests.
