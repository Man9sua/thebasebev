import { instagramAccount, instagramPosts } from "@/lib/instagram";
import { edgeCached } from "@/lib/edge-cache";
import { workerEnvironment } from "@/lib/worker-env";

export const dynamic = "force-dynamic";

// The "Follow us" row reads this. No token yet, or Instagram down: an empty
// list, and the row hides itself.
export async function GET(request: Request) {
  return edgeCached(request, 60 * 60, async () => {
    const account = await instagramAccount(await workerEnvironment()).catch(() => null);
    if (!account) return Response.json({ posts: [] }, { headers: { "Cache-Control": "no-store" } });
    try {
      const posts = await instagramPosts(account);
      return Response.json({ posts }, { headers: { "Cache-Control": "public, max-age=3600" } });
    } catch {
      return Response.json({ posts: [] }, { headers: { "Cache-Control": "no-store" } });
    }
  });
}
