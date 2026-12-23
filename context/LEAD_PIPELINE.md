# Lead pipeline

How a THE BASE enquiry reaches Odoo, before and after the Next.js migration.

## Legacy Tilda

```text
Tilda form
→ POST https://tilda-odoo.thebasebev.workers.dev
→ Odoo webhook
```

The Worker is a thin converter: it accepts either JSON or `multipart/form-data`,
flattens it, and forwards it as JSON to the Odoo webhook. It always answers
`200 {"status":"ok"}`, including when the Odoo call fails, so Tilda never shows a
delivery error. That Worker is live production infrastructure and is **not**
modified, redeployed, or deleted by this migration.

## Next.js site

```text
Next.js form
→ POST /api/leads            (same-origin, server-side proxy)
→ POST $LEAD_API_URL         (authenticated relay for the current environment)
→ Odoo webhook
```

The browser only submits leads to `/api/leads`. Server-generated checkout
leads use the same relay, Bearer key and field mapping.

## Future — direct integration

```text
Next.js form
→ POST /api/leads
→ Odoo
```

Deliberately **not** done yet. The working production contract is preserved
first; replacing the Worker hop is a separate refactor once the migration is
stable. Only the upstream call inside `src/app/api/leads/route.ts` changes.

## Field mapping

Odoo parses Tilda's field vocabulary, so every payload is translated back to it
in `src/lib/lead-forms.ts` — one place, not per form.

| Internal (TypeScript) | Sent upstream | Notes |
| --- | --- | --- |
| `name` | `name` / `Name` | capitalised for `order`, the cart-derived form |
| `email` | `email` / `Email` | same rule |
| `phone` | `Phone` | Tilda assembles this from its phone-mask parts |
| `message` | `text` / `Comments` | `Comments` for `order` |
| `company` | `company` | |
| `country` | `country` | ISO code from the phone-mask selector |
| `formName` | `tildaspec-formname`, `formname` | what Odoo routes on |
| `formType` | `formtype` | new, allowlisted internally |
| `landingPage` | `landing_page` | first touch |
| `submissionPage` | `current_page` | |
| `referrer` | `referrer` | |
| `utm_*` | `utm_*` | unchanged, all five keys |
| `consent` | `consent` | `yes` / `no`, omitted when unknown |
| `order` | `order_json` | JSON string, matching the Tilda order form |
| server request ID | `request_id` | non-PII correlation ID returned to the browser |
| receive time | `server_timestamp` | server-side ISO timestamp |

Casing is not cosmetic here: the lowercase set comes from the audited
`form860957415` ("Contact Us") markup, the capitalised set from the cart and
order forms. Sending the wrong one drops values silently in Odoo.

## Form registry

| Form | Type | Tilda id | Route(s) |
| --- | --- | --- | --- |
| Contact Us | `contact` | `form860957415` | `/contacts` |
| Partner with Us | `partner` | `form861442702` | popup, most pages |
| Free Sample | `sample` | `form1855223381`, `form861448872` | popup |
| Custom flavour | `custom-flavour` | `form1855213141`, `form861445930` | popup |
| Custom flavor for your brand | `custom-flavour` | `form1855232921`, `form861451973` | popup |
| Join Our Team | `careers` | `form909008440` | `/about-us` |
| Place order | `order` | `form2480420851` | `/page154766476.html` |

Carts (`form2989879303`, `form900152458`) are **not** lead forms. They carry
`data-formactiontype="2"` and a payment step, and continue through the legacy
Tilda pipeline untouched.

> **Where the markup lives.** Only `form860957415` appears as real `<form>`
> markup in the Tilda export. The Zero Block popups export their artboard and
> copy but declare their form as `data-elem-type='form'` with no fields; those
> are built in the browser by `tilda-zero-forms-1.0.min.js`. They do render and
> submit correctly on the clone — verified in-browser: all four popups mount with
> `name`, `email`, `Phone`, a consent checkbox (named
> `Политика конфиденциальности`), and `form-spec-comments`.
>
> Two consequences. Grepping the export for a form will not find these — read the
> rendered DOM instead. And the honeypot has to be attached from a
> `MutationObserver`, because the forms do not exist at hydration time.
>
> When the redesign replaces these popups with real React forms, they post to
> `/api/leads` with the types above and need no further mapping work.

## Claiming the submit

`LeadAttributionBridge` intercepts submissions at **window capture**, on both
`click` and `submit`.

Listening for `submit` alone is not enough: Tilda's `tilda-forms-1.0.min.js`
calls `preventDefault()` on the submit button's click, so on a page where that
script has finished binding no `submit` event is ever dispatched — the form
silently does nothing. Claiming the click in the capture phase runs ahead of
Tilda's element and document handlers. The `submit` listener stays for keyboard
submits and for forms the Tilda script does not drive.

Ownership is decided by `isOwnedTildaLeadForm` against the audited allowlist.
Cart forms are deliberately excluded and keep their legacy payment flow.

## Attribution

The bridge is mounted in the root layout, including the redesigned homepage.
First touch is captured on the first page of a session and kept in
`sessionStorage` under `thebase:first-touch-attribution:v1`. A visitor who lands
on `/matcha?utm_source=chatgpt.com`, browses, and submits from `/contacts` still
delivers `utm_source=chatgpt.com` plus the original `landing_page`.

The current Odoo automation has no dedicated fields for the complete contract.
The adapter therefore keeps the flat Tilda keys and appends a deterministic
`THE BASE ATTRIBUTION` block to the existing message/description channel. This
preserves request ID, timestamps, form, country, landing/submission pages,
referrer and all five UTM values without changing production Odoo automation.

`utm_source=chatgpt.com` is a live B2B referral source. Losing it is a business
regression, and `npm run audit:leads` asserts it end to end.

## Error handling

Unlike the old Worker, `/api/leads` never reports a success it did not achieve.

| Condition | Status | `error` |
| --- | --- | --- |
| Non-POST | 405 | `method_not_allowed` |
| Body over 64 KB | 413 | `payload_too_large` |
| Bad JSON, failed validation, form type not allowlisted | 400 | `invalid_payload` |
| Rate limited | 429 | `rate_limited` (+ `Retry-After`) |
| `LEAD_API_URL` missing or unusable | 503 | `lead_backend_unavailable` |
| Upstream answered non-2xx | 502 | `lead_delivery_failed` |
| Upstream timed out (10 s) | 504 | `lead_delivery_timeout` |
| Delivered | 200 | — `{"ok":true}` |
| Honeypot tripped | 202 | — `{"ok":true}`, not forwarded |

Responses carry a `requestId` and a generic user-facing `message`. Upstream
status codes, the Worker URL, and Odoo are never exposed to the client.

## Rate limiting

5 posts per minute per client IP, counted in two places.

`LEAD_RATE_LIMIT` in `wrangler.jsonc` is Cloudflare's own Rate Limiting binding
(`REPORT_RATE_LIMIT` does the same for `/api/csp-report`). It counts in one place
for the whole colo, so a flood spread across isolates is counted once. Changing
the limit or the window means changing `simple` there; `namespace_id` identifies
the counter and must not be reused for a different rule.

`src/lib/rate-limit.ts` keeps the in-process Map as the fallback, for local dev
and for any request where the binding is missing or errors. On its own it is
per-isolate, so it absorbs stuck retry loops rather than guaranteeing a limit —
which is why it is no longer the only counter. `checkSharedRateLimit` is the
entry point; call it rather than `checkRateLimit`.

A WAF rate limiting rule (Security → WAF, `ip.src`, 5 requests / 60 seconds,
managed challenge) would stop a flood before it reaches the Worker at all, and is
still worth adding; it is not a substitute for either counter above.

## Logging

One structured line per submission: timestamp, request id, form type, route,
outcome, upstream status, duration. Names, emails, phone numbers, message
bodies, the upstream URL, and secrets are never logged.

## Configuration

`LEAD_API_URL` is server-side only — a `NEXT_PUBLIC_` prefix would publish the
pipeline to every visitor. Set it as a Cloudflare environment variable/secret
per environment; never commit the value.

Each site Worker uses a separate pair of secrets, `LEAD_API_URL` and `LEAD_API_KEY`.
Update both in one bulk secrets operation when switching relays.

| Site | Receiver | Matching receiver secret |
| --- | --- | --- |
| the-base-production | the-base-production-leads | LEAD_API_KEY |
| the-base-staging | the-base-staging-leads | LEAD_RELAY_AUTH_TOKEN |

Only the receivers need the `ODOO_WEBHOOK` secret. The production receiver has
its own `wrangler.production-leads.jsonc` and deploys separately from the site.
Verify rejected requests with an empty JSON array. Expect 401 without a key
and 400 with the correct key. Neither request reaches Odoo.

## Tests

```bash
node scripts/audit-production-lead-relay.mjs
npm run audit:leads
```

Boots the app against a local mock upstream and checks validation, the API
contract, attribution, legacy field mapping, upstream failure handling, spam
protection, and that no upstream URL leaks into HTML or the repository. It never
contacts the real Worker or Odoo.

```bash
LEAD_LIVE_TEST=1 LEAD_LIVE_TEST_EMAIL=<team mailbox> \
  npm run test:lead-live -- https://the-base-staging.mansua.workers.dev
```

Sends exactly one real lead through the full pipeline. Opt-in, refuses to run in
CI, and refuses to target the production domain. A human then confirms the record
in Odoo.

## Telegram

Tilda delivers leads to Telegram separately from the Odoo webhook. The Next.js
pipeline does not reproduce that. See `context/TELEGRAM_MIGRATION.md`.
