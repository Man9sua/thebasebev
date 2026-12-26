# Checkout (/checkout)

## Two modes

1. Embedded (target). Stripe Embedded Checkout (`ui_mode: "embedded_page"`) sits on /checkout. Stripe collects name, email, phone, delivery address and payment; Apple Pay, Google Pay and Link fill them in. Our form adds only what Stripe does not collect: business type, company and TRN (behind "I need a tax invoice"), a map pin and notes for the driver. These ride on the Checkout Session metadata through `POST /api/checkout/stripe/details` and reach Odoo with the paid order.
2. Hosted (fallback). Used while the publishable key is not set. Our form collects contact and address; the Checkout Session gets `customer_email` from the form, no `shipping_address_collection`, and Stripe's hosted page only takes payment. Odoo gets the address from our form.

Embedded turns on by itself when `STRIPE_LIVE_PUBLISHABLE_KEY` (`pk_live_...`, or `STRIPE_PUBLISHABLE_KEY` = `pk_test_...` on staging) is set in Cloudflare. Nothing else changes.

A third path, "Bank transfer on invoice", appears only with "I need a tax invoice". It sends the order to the lead pipeline as "Order on invoice, awaiting payment"; the team emails the tax invoice from Odoo and dispatches after payment.

## Checkout Session (protocol 3)

- `phone_number_collection`, `tax_id_collection` on; `billing_address_collection: auto`; `allow_promotion_codes`; `locale: auto`.
- `custom_text.submit`: "Next working day delivery in the UAE. Free from AED 200".
- No `payment_method_types`, so wallets and Link follow the Dashboard.
- Goods: line items named "Matcha Classic, 500 g" with the pack photo (`product_data.images`), 5% VAT tax rate.
- Delivery: one `shipping_options` rate, Standard AED 15 with VAT or free from AED 200 of products with VAT (AED 190.48 excl. VAT). Stripe cannot attach a manual tax rate to shipping, so the rate amount includes its 5% VAT (AED 31.50). Totals equal the server quote; Odoo receives the same snapshot as before, delivery line included.
- `expires_at`: 1 hour. Return URL: `/ae/order/thanks?session_id={CHECKOUT_SESSION_ID}`.
- Branding is set in the Stripe Dashboard and is not touched in code.

Protocol 2 sessions (delivery as a line item) are still verified, so payments started before the switch complete normally.

## After payment

- Webhook `checkout.session.completed`: verified against the snapshot, then the Odoo quotation as before. Buyer name, email and phone come from Stripe; business type, TRN and notes from metadata; billing falls back to the delivery address.
- With a promotion code the charged total differs from the quotation, so the order goes to the team as a lead "Paid order with promotion code" (once) instead of an automatic quotation.
- `/ae/order/thanks`: order number (Odoo quotation), contents, delivery date, WhatsApp button, GA4 `purchase` with value and items.

## Abandoned carts

An unpaid session expires after 1 hour. Webhook `checkout.session.expired`: if the customer typed an email, a lead "Abandoned checkout" goes through the lead pipeline (same Odoo route as forms) with the basket, so a manager can follow up on WhatsApp. One lead per session.

## GA4

`begin_checkout`, `add_shipping_info`, `add_payment_info` (payment type from Stripe's `checkoutSubmitted`, or card / bank_transfer), `express_checkout_click` (Apple Pay, Google Pay, Link), `purchase` on the thank-you page.

## Manual steps (Stripe and Cloudflare)

1. Cloudflare, Worker `the-base-production`, variables: add `STRIPE_LIVE_PUBLISHABLE_KEY` = the live publishable key (Stripe, Developers, API keys). This switches /checkout to Embedded Checkout.
2. Stripe, Settings, Payment methods, Payment method domains: add `thebasebev.com` and `www.thebasebev.com` so Apple Pay shows inside Embedded Checkout.
3. Stripe, Developers, Webhooks, the live endpoint `/api/stripe/webhook`: add the event `checkout.session.expired` (abandoned carts).
