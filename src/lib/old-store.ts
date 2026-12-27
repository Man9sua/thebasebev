// The retail shop used to live on Shopify at thebasestore.online. The plan there ends on
// 26 January 2027; once the domain points at this worker, every address on it lands in the
// shop here, so old links in posts, bios and search results keep working.
export const OLD_STORE_HOSTS = new Set(["thebasestore.online", "www.thebasestore.online"]);

const SHOP = "https://thebasebev.com/ae/shop";

// Shopify paths that have a clear page of their own here. Everything else goes to the shop.
const PAGES: ReadonlyArray<[RegExp, string]> = [
  [/^\/pages\/contact/i, "https://thebasebev.com/ae/contacts"],
  [/^\/policies\/refund-policy/i, "https://thebasebev.com/ae/delivery-returns"],
  [/^\/policies\/shipping-policy/i, "https://thebasebev.com/ae/delivery-returns"],
  [/^\/policies\/privacy-policy/i, "https://thebasebev.com/ae/privacy"],
  [/^\/policies\/terms-of-service/i, "https://thebasebev.com/ae/terms"],
  [/^\/blogs\//i, "https://thebasebev.com/ae/blog"],
];

export function oldStoreRedirect(url: URL): string | null {
  if (!OLD_STORE_HOSTS.has(url.hostname.toLowerCase())) return null;
  for (const [pattern, target] of PAGES) if (pattern.test(url.pathname)) return target;
  return SHOP;
}
