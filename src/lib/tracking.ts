import { consentSnapshot } from "@/lib/consent";
import type { LeadFormType } from "@/lib/lead-forms";
import { pageMarket } from "@/lib/market-preference";

// Stable analytics names for Google Ads conversions. Form IDs change with edits,
// so GTM triggers listen to these events instead.
export type AnalyticsFormType =
  | "contact"
  | "sample"
  | "tasting"
  | "private_label"
  | "rnd"
  | "distributor"
  | "order";

type AnalyticsWindow = Window & {
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
};

const GA4_DESTINATION = process.env.NEXT_PUBLIC_GA_ID?.trim() || "G-VKXMKBRV73";

export function trackEvent(event: string, parameters: Record<string, unknown>, userData?: Record<string, unknown>) {
  const analytics = window as AnalyticsWindow;
  const layer = (analytics.dataLayer ??= []);
  if (!analytics.gtag) {
    layer.push({ event, ...parameters });
    return;
  }
  // Keep consented enhanced-conversion data separate from GA4 event parameters.
  if (userData) layer.push({ user_data: userData });
  analytics.gtag("event", event, { ...parameters, send_to: GA4_DESTINATION });
  if (userData) layer.push({ user_data: null });
}

function analyticsFormType(form: HTMLFormElement, type: LeadFormType): AnalyticsFormType | null {
  const override = form.dataset.analyticsFormType;
  if (override) return override as AnalyticsFormType;
  switch (type) {
    case "contact":
      return "contact";
    case "sample":
      return "sample";
    case "custom-flavour":
      return "private_label";
    case "partner":
      return /\/rnd(?:\/|$)/.test(window.location.pathname) ? "rnd" : "distributor";
    case "order":
      return "order";
    case "careers":
      return null;
  }
}

type LeadDetails = {
  formType: LeadFormType;
  product?: string;
  country?: string;
  email?: string;
  phone?: string;
};

export function trackLeadSuccess(form: HTMLFormElement, lead: LeadDetails) {
  const context = { page_path: window.location.pathname, ...pageMarket(window.location.pathname) };

  if (lead.formType === "careers") {
    trackEvent("careers_apply", context);
    return;
  }

  // "Existing order" on the contact form is support traffic, not a new lead.
  if (lead.formType === "contact" && lead.product?.toLowerCase() === "existing order") {
    trackEvent("existing_order", context);
    return;
  }

  const userData = consentSnapshot()?.marketing && (lead.email || lead.phone)
    ? { email: lead.email, phone_number: lead.phone }
    : undefined;

  trackEvent("generate_lead", {
    form_type: analyticsFormType(form, lead.formType),
    inquiry_type: lead.product,
    product: form.dataset.analyticsProduct,
    country: lead.country,
    ...context,
  }, userData);
}

type ContactMethod = "whatsapp" | "phone" | "email";

function contactMethod(link: HTMLAnchorElement): ContactMethod | null {
  const declared = link.dataset.track;
  if (declared === "whatsapp" || declared === "phone" || declared === "email") return declared;
  const href = link.getAttribute("href")?.trim().toLowerCase() ?? "";
  if (/^https?:\/\/(?:wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//.test(href) || href.startsWith("whatsapp:")) return "whatsapp";
  if (href.startsWith("tel:")) return "phone";
  if (href.startsWith("mailto:")) return "email";
  return null;
}

export function trackContactClick(event: MouseEvent) {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>("a[href]");
  if (!link) return;
  const method = contactMethod(link);
  if (!method) return;
  trackEvent("contact_click", {
    method,
    page_path: window.location.pathname,
    ...pageMarket(window.location.pathname),
  });
}
