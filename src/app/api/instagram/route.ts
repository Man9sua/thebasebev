import { feedPosts } from "@/lib/instagram";
import { edgeCached } from "@/lib/edge-cache";
import { workerEnvironment } from "@/lib/worker-env";

export const dynamic = "force-dynamic";

// The "Follow us" row reads this. No feed yet, or Instagram down: an empty
// list, and the row hides itself.
export async function GET(request: Request) {
  return edgeCached(request, 60 * 60, async () => {
    try {
      const posts = await feedPosts(await workerEnvironment());
      return Response.json({ posts }, { headers: { "Cache-Control": posts.length ? "public, max-age=3600" : "no-store" } });
    } catch {
      return Response.json({ posts: [] }, { headers: { "Cache-Control": "no-store" } });
    }
  });
}
