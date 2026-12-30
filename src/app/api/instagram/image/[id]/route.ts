import { instagramAccount, instagramImageUrl } from "@/lib/instagram";
import { edgeCached } from "@/lib/edge-cache";
import { workerEnvironment } from "@/lib/worker-env";

export const dynamic = "force-dynamic";

// Post pictures come through our own domain: Instagram's picture links expire,
// and the page then needs no third-party image host.
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return new Response(null, { status: 404 });
  return edgeCached(request, 24 * 60 * 60, async () => {
    const account = await instagramAccount(await workerEnvironment()).catch(() => null);
    const src = account ? await instagramImageUrl(account, id) : null;
    const image = src ? await fetch(src) : null;
    const type = image?.headers.get("content-type") ?? "";
    if (!image?.ok || !type.startsWith("image/")) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
    return new Response(image.body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=86400" } });
  });
}
