// Cloudflare's per-colo cache for GET routes that call a slow outside API.
// Only responses marked public are stored. Off the Worker (build, tests) there
// is no cache and the route simply runs.
type EdgeCache = {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
};

function edgeCache(): EdgeCache | null {
  const store = (globalThis as { caches?: { default?: EdgeCache } }).caches;
  return store?.default ?? null;
}

export async function edgeCached(request: Request, seconds: number, produce: () => Promise<Response>) {
  const cache = edgeCache();
  const key = new Request(new URL(request.url).toString(), { method: "GET" });
  const hit = await cache?.match(key).catch(() => undefined);
  if (hit) return hit;
  const response = await produce();
  if (cache && response.ok && (response.headers.get("Cache-Control") ?? "").startsWith("public")) {
    const stored = response.clone();
    const headers = new Headers(stored.headers);
    headers.set("Cache-Control", `public, max-age=${seconds}`);
    await cache.put(key, new Response(stored.body, { status: stored.status, headers })).catch(() => undefined);
  }
  return response;
}
