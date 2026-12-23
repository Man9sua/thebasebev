import { getFirstTouchAttribution } from "@/components/forms/first-touch";
import { getShopProduct, type ShopKind } from "@/data/shop";
import { isShopQuantity, SHOP_MAX_LINES } from "./shop-limits";
import type { CartItem } from "./cart-store";
import { isTimeout, LEAD_TIMEOUT_MS, timeoutSignal } from "./fetch-timeout";
import { defaultFormName } from "./lead-forms";
import { MAX_MESSAGE_LENGTH, MAX_SHORT_TEXT_LENGTH, validateLeadPayload } from "./leads";
import { trackEvent } from "./tracking";
import { formatShopMoney, getShopQuote, getShopUnitAmount, shopItemKind } from "./shop-payment";
import { SITE_FACTS } from "@/content/site-facts";

export type ShopCustomer = {
  name: string; email: string; phone: string;
  businessType?: string; company?: string; website?: string; emirate?: string;
  city?: string; street?: string; postalCode?: string; unit?: string; trn?: string; notes?: string;
};
export type ShopQuoteRequest = {
  kind: "products"; country: string; items: readonly (CartItem & { kind?: ShopKind })[]; customer: ShopCustomer; consent: boolean;
  shippingMethod?: "standard" | "express";
  // "bank_transfer": a paid order on invoice, created as awaiting payment; the team emails the tax invoice.
  paymentMethod?: "bank_transfer";
};

export async function submitShopQuoteRequest(input: ShopQuoteRequest): Promise<{ ok: boolean; message?: string }> {
  if (!input.consent) return { ok: false, message: "Please agree to the Privacy Policy." };
  if (!input.items.length || input.items.length > SHOP_MAX_LINES) {
    return { ok: false, message: "Please review the items in your basket." };
  }
  const items = input.items.map((item) => ({ item, product: getShopProduct(item.slug) }));
  if (items.some(({ item, product }) => !product?.flavors.includes(item.flavor) || !isShopQuantity(item.quantity)
    || shopItemKind(input.kind, item) !== "products")) {
    return { ok: false, message: "Please review your selected flavours and quantities." };
  }
  const customer = input.customer;
  const formType = "order";
  const bankTransfer = input.paymentMethod === "bank_transfer";
  const introduction = bankTransfer
    ? "ORDER, AWAITING PAYMENT (bank transfer). Email the tax invoice with bank details to the customer. Dispatch after payment."
    : "Shop product order request. Confirm before payment.";
  const quote = getShopQuote({ kind: input.kind, country: input.country, shippingMethod: input.shippingMethod ?? "standard", items: input.items });
  const details = [
    `Business: ${customer.businessType ?? ""}`, `Website / Instagram: ${customer.website ?? ""}`,
    `Delivery address: ${[customer.emirate, customer.city, customer.street, customer.unit, customer.postalCode, input.country].filter(Boolean).join(", ")}`,
    bankTransfer ? "Delivery: standard, next working day after payment." : `Delivery: ${input.shippingMethod ?? "standard"}. Confirm delivery cost before payment.`,
    customer.company ? `Company: ${customer.company}` : "",
    quote?.ready ? `Subtotal excl. VAT: ${formatShopMoney(quote.subtotal!)}; delivery excl. VAT: ${formatShopMoney(quote.shipping!)}; VAT (5%): ${formatShopMoney(quote.vat!)}; total: ${formatShopMoney(quote.total!)}.` : "",
    customer.trn ? `TRN: ${customer.trn}` : "", customer.notes ?? "",
  ].filter(Boolean).join("\n");
  const selection = items.map(({ item, product }) => `${product!.name} ${item.flavor} x ${item.quantity}`).join("\n");
  const detailedMessage = [introduction, selection, details].join("\n");
  const message = detailedMessage.length <= MAX_MESSAGE_LENGTH ? detailedMessage : [
    introduction,
    `${items.length} flavours, ${input.items.reduce((total, item) => total + item.quantity, 0)} units. Full selection and quantities are included in the order details.`,
    details,
  ].join("\n");
  const productNames = [...new Set(items.map(({ product }) => product!.name))];
  const productSummary = productNames.join(", ");
  const payload = {
    ...getFirstTouchAttribution(), formType, formName: defaultFormName(formType),
    name: customer.name, email: customer.email, phone: customer.phone, company: customer.company, country: input.country,
    product: bankTransfer ? "Order on invoice, awaiting payment" : productSummary.length <= MAX_SHORT_TEXT_LENGTH ? productSummary : `${productNames.length} product ranges`, message, consent: input.consent,
    order: { currency: "AED", ...(quote?.ready ? { total: quote.total! / 100 } : {}), items: items.map(({ item, product }) => {
      const amount = getShopUnitAmount(item.slug, undefined, item.flavor);
      return {
        name: `${product!.name} ${item.flavor}`,
        sku: `${item.slug}::${item.flavor}`, quantity: item.quantity,
        ...(amount === null ? {} : { unitPrice: amount / 100 }),
      };
    }) },
    submissionPage: window.location.href, clientTimestamp: new Date().toISOString(),
  };
  const validation = validateLeadPayload(payload);
  if (!validation.ok) return { ok: false, message: "Please check your contact details and address." };
  try {
    const response = await fetch("/api/leads", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(validation.data),
      signal: timeoutSignal(LEAD_TIMEOUT_MS),
    });
    const result = await response.json().catch(() => null) as { ok?: boolean } | null;
    if (response.ok && result?.ok === true) {
      trackEvent("generate_lead", { form_type: formType, product: payload.product, country: input.country, page_path: window.location.pathname });
      return { ok: true };
    }
    return { ok: false, message: `Your request could not be delivered. Please try again or contact ${SITE_FACTS.email}.` };
  } catch (reason) {
    // After a timeout the request may still have landed, so we do not invite a
    // second one: a duplicate enquiry wastes the manager's morning.
    if (isTimeout(reason)) return { ok: false, message: "The network is slow and we lost the connection. Your request may still have reached us, so message us on WhatsApp instead of sending it twice." };
    return { ok: false, message: "Your request could not be delivered. Please check your connection and try again." };
  }
}
