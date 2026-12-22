// What Cache-Control a response gets, by path. Pulled out of worker.ts so the
// rules can be tested without booting the Worker.

// Hashed build output only. Everything else, images included, keeps its name
// between releases and must stay revalidated.
const IMMUTABLE_ASSET = /^\/_next\/static\//;

export const IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable";

export function cacheControlFor(pathname: string, isApprovedProductionHost: boolean, status = 200): string | null {
  if (pathname.startsWith("/api/")) return "no-store";
  // Next puts a content hash in these file names, so a given name can never hold
  // different bytes. They were being revalidated on every navigation: 22 of the
  // 33 "has this changed?" round trips on a second page view.
  // A miss during a release must not be remembered for a year with the same header.
  if (IMMUTABLE_ASSET.test(pathname)) return status < 400 ? IMMUTABLE_CACHE_CONTROL : "no-store";
  // Previews and staging stay uncached, so a deploy is visible immediately.
  if (!isApprovedProductionHost) return "no-store";
  // Documents keep whatever the framework set.
  return null;
}
