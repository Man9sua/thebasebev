import { SITE_FACTS } from "@/content/site-facts";

// Sales WhatsApp used by blog product cards and the "Need help with your menu?"
// block. Taken from site-facts, which this file used to repeat by hand: a number
// written out twice is a number that gets changed once.
export const BLOG_WHATSAPP = SITE_FACTS.whatsapp.digits;

export function whatsAppHref(text: string) {
  return `https://wa.me/${BLOG_WHATSAPP}?text=${encodeURIComponent(text)}`;
}
