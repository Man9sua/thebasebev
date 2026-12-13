# GA4 events for Google Ads

All events go to the dataLayer (GTM-WPRV8CZ2, GA4 G-VKXMKBRV73) through `trackEvent` in src/lib/tracking.ts.

| Event | Fires when | Parameters | Google Ads |
|---|---|---|---|
| generate_lead | Any lead form is accepted by /api/leads | form_type (order, sample, rnd, private_label, distributor, tasting, contact), inquiry_type, product, country, page_path | Primary conversion |
| tasting_booking | A showroom slot is booked (/showroom or /contacts with type Showroom) | inquiry_type, page_path | Primary conversion |
| purchase | Stripe payment confirmed on the return page, once per session, live mode only | transaction_id, value, currency AED, order_kind | Primary conversion, value from event |
| begin_checkout | Checkout opens with a filled basket | value, currency AED, items | Secondary |
| add_to_cart | Item added on a SKU page or in the shop | items, currency AED | Secondary |
| whatsapp_click | Any wa.me link or the floating button | sku, page, link_location, page_path | Secondary (or primary for Search lead campaigns) |
| phone_click | Any tel: link | page, page_path | Secondary |
| contact_click | Any WhatsApp, phone or email link | method, page_path | Reporting only |

Setup in GA4: mark generate_lead, tasting_booking, purchase, whatsapp_click and phone_click as key events, then import them in Google Ads (Goals, Conversions, Import, Google Analytics 4). Legacy Tilda pages send legacy_whatsapp_click and legacy_phone_click; do not import those.

Numbers: UAE pages use +971 52 966 0133; export and distributor pages (and non UAE country paths) use +971 58 607 1080.
