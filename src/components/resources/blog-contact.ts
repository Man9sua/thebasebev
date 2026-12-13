// Sales WhatsApp used by blog product cards and the "Need help with your menu?" block.
export const BLOG_WHATSAPP = "971529660133";

export function whatsAppHref(text: string) {
  return `https://wa.me/${BLOG_WHATSAPP}?text=${encodeURIComponent(text)}`;
}
