import { buildGoogleFeed } from "@/lib/merchant-feed";
import { SKU_PAGES } from "@/lib/sku-pages";

export const dynamic = "force-static";

export function GET() {
  return new Response(buildGoogleFeed(SKU_PAGES), {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
}
