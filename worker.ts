// @ts-expect-error -- generated module intentionally has no checked-in types.
import openNextWorker from "./.open-next/worker.js";
import legacyRouteRedirects from "./src/data/legacy-route-redirects.json";
import publicRoutePaths from "./src/data/public-route-paths.json";
import legacyPostRedirects from "./src/data/legacy-post-redirects.json";
import blogRecipeRedirects from "./src/data/blog-recipe-redirects.json";
import { publicPath } from "./src/lib/site-paths";
import { retiredRouteRedirect, toDefaultCountryPath } from "./src/lib/country-paths";
import { oldAddress } from "./src/lib/old-addresses";
import { oldStoreRedirect } from "./src/lib/old-store";
import { CONTENT_SECURITY_POLICY_REPORT_ONLY } from "./src/lib/content-security-policy";
import { sendDueReminders } from "./src/lib/reorder-reminder";
import { dailyPost, sendCalls } from "./src/lib/telegram-bot";
import { cacheControlFor } from "./src/lib/cache-policy";
import { withByteRange } from "./src/lib/byte-range";

type WorkerEnvironment = {
  APP_ENV?: "staging" | "production";
  ASSETS?: {
    fetch(request: Request): Promise<Response>;
  };
  [key: string]: unknown;
};

type WorkerExecutionContext = {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
};

const SITE_HOST = "thebasebev.com";
const WWW_HOST = `www.${SITE_HOST}`;
const PRODUCTION_HOSTS = new Set([SITE_HOST, WWW_HOST]);

const RETIRED_LEGACY_REDIRECTS = legacyRouteRedirects as ReadonlyArray<{
  source: string;
  destination: string;
}>;

const PERMANENT_REDIRECTS = new Map<string, string>([
  ...publicRoutePaths.map((route) => [route, publicPath(route)] as const),
  ...RETIRED_LEGACY_REDIRECTS.map(({ source, destination }) => [source, publicPath(destination)] as const),
  ...blogRecipeRedirects.flatMap(({ source, destination }) => [
    [source, publicPath(destination)] as const,
    [`/ae${source}`, publicPath(destination)] as const,
  ]),
  ...legacyPostRedirects.flatMap(({ source, destination }) => [
    [source, publicPath(destination)] as const,
    [`/ae${source}`, publicPath(destination)] as const,
  ]),
  ["/page65953477.html", publicPath("/")],
  ["/page65953593.html", publicPath("/")],
  ["/raf-cofeee", publicPath("/raf-coffee")],
  ["/raf-cofee", publicPath("/raf-coffee")],
  ["/functional-wellness", publicPath("/shop")],
  ["/cabinet", publicPath("/")],
  [
    "/tpost/vb9gvbp5m1-the-unmanned-cafe-is-already-here-its-we",
    publicPath("/blog/unmanned-cafs-have-one-weak-link-ingredi"),
  ],
  [
    "/tpost/gflfp1fx41-why-matcha-belongs-on-your-menu-the-numb",
    publicPath("/blog/the-numbers-behind-matchas-green-rush"),
  ],
  [
    "/tpost/eljzud0n91-karak-and-masala-are-different-builds-on",
    publicPath("/blog/one-sku-two-builds-30-seconds"),
  ],
  ["/tpost/je9sca5h71-brix", publicPath("/glossary/brix")],
  ["/ae/tpost/je9sca5h71-brix", publicPath("/glossary/brix")],
]);

function normalizePathname(pathname: string) {
  if (pathname === "/") return pathname;
  return pathname.replace(/\/+$/, "") || "/";
}

function staticPageAssetPath(pathname: string) {
  if (pathname === "/") return "/__static_pages/index.html";
  if (pathname === "/robots.txt" || pathname === "/sitemap.xml") {
    return `/__static_pages${pathname}`;
  }
  return `/__static_pages${pathname}.html`;
}

function requestForAsset(request: Request, pathname: string) {
  const url = new URL(request.url);
  url.pathname = pathname;
  return new Request(url, {
    method: request.method,
    headers: request.headers,
  });
}

function withDeploymentHeaders(
  request: Request,
  response: Response,
  environment: WorkerEnvironment,
) {
  const headers = new Headers(response.headers);
  const hostname = new URL(request.url).hostname.toLowerCase();
  const isApprovedProductionHost =
    environment.APP_ENV === "production" && PRODUCTION_HOSTS.has(hostname);

  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Content-Security-Policy-Report-Only", CONTENT_SECURITY_POLICY_REPORT_ONLY);

  if (!isApprovedProductionHost) {
    headers.set("X-Robots-Tag", "noindex, nofollow");
  } else {
    headers.delete("X-Robots-Tag");
  }

  const cacheControl = cacheControlFor(new URL(request.url).pathname, isApprovedProductionHost, response.status);
  if (cacheControl) headers.set("Cache-Control", cacheControl);

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

async function staticFastPath(
  request: Request,
  environment: WorkerEnvironment,
): Promise<Response | null> {
  if (!environment.ASSETS || !["GET", "HEAD"].includes(request.method)) return null;

  const url = new URL(request.url);
  const pathname = normalizePathname(url.pathname);

  if (pathname === "/api/health" && request.method === "GET") {
    return Response.json(
      { status: "ok" },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  // The site has one address. www answers with a redirect, in the same step as a page that moved,
  // so Google stops counting www as a second copy of every page.
  const www = url.hostname.toLowerCase() === WWW_HOST;
  if (www) {
    url.hostname = SITE_HOST;
    url.protocol = "https:";
  }

  // The shop and the customer account live under /ae for every country site (next.config says the same,
  // but this fast path answers before Next sees the request, so it has to send the visitor on itself).
  const uaeOnly = pathname.match(/^(?:\/[a-z]{2})?\/(order\/track|account)$/);
  if (uaeOnly && !pathname.startsWith("/ae/")) {
    url.pathname = `/ae/${uaeOnly[1]}`;
    return new Response(null, { status: 302, headers: { Location: url.toString() } });
  }

  const old = oldAddress(pathname);
  const redirect = PERMANENT_REDIRECTS.get(pathname) ?? retiredRouteRedirect(pathname) ?? (old && publicPath(old));
  if (redirect || www) {
    if (redirect) url.pathname = redirect;
    return new Response(null, {
      status: 301,
      headers: { Location: url.toString() },
    });
  }

  const directAsset = await environment.ASSETS.fetch(request);
  if (directAsset.status !== 404) return pathname.endsWith(".mp4") ? withByteRange(request, directAsset) : directAsset;

  if (pathname.startsWith("/api/")) return null;

  const documentPathname = toDefaultCountryPath(pathname);

  if (request.headers.has("RSC")) {
    const segment = request.headers.get("Next-Router-Segment-Prefetch");
    if (segment && (!segment.startsWith("/") || segment.includes(".."))) return null;

    const base = staticPageAssetPath(documentPathname).replace(/\.html$/, "");
    const payload = await environment.ASSETS.fetch(
      requestForAsset(request, segment ? `${base}.segments${segment}.segment.rsc` : `${base}.rsc`),
    );
    if (payload.status === 404) return null;

    const headers = new Headers(payload.headers);
    headers.set("Content-Type", "text/x-component; charset=utf-8");
    headers.set(
      "Vary",
      "RSC, Next-Router-State-Tree, Next-Router-Prefetch, Next-Router-Segment-Prefetch",
    );
    return new Response(payload.body, { status: 200, headers });
  }

  const pageAsset = await environment.ASSETS.fetch(
    requestForAsset(request, staticPageAssetPath(documentPathname)),
  );
  if (pageAsset.status !== 404) {
    // One address per page: "/ae/matcha/" answers with one 301 to "/ae/matcha", as the canonical says.
    if (url.pathname !== pathname) {
      url.pathname = pathname;
      return new Response(null, { status: 301, headers: { Location: url.toString() } });
    }
    const status = pathname === "/_not-found" ? 404 : pageAsset.status;
    return new Response(pageAsset.body, {
      status,
      headers: pageAsset.headers,
    });
  }

  const notFoundAsset = await environment.ASSETS.fetch(
    requestForAsset(request, "/__static_pages/_not-found.html"),
  );
  return new Response(notFoundAsset.body, {
    status: 404,
    headers: notFoundAsset.headers,
  });
}

const worker = {
  async fetch(
    request: Request,
    environment: WorkerEnvironment,
    context: WorkerExecutionContext,
  ) {
    const oldStore = oldStoreRedirect(new URL(request.url));
    if (oldStore) return new Response(null, { status: 301, headers: { Location: oldStore } });
    const response =
      (await staticFastPath(request, environment)) ??
      (await openNextWorker.fetch(request, environment, context));
    return withDeploymentHeaders(request, response, environment);
  },
  // Daily cron (wrangler.jsonc, production): reorder reminders whose day has come.
  async scheduled(_event: unknown, environment: WorkerEnvironment, context: WorkerExecutionContext) {
    context.waitUntil(sendDueReminders(environment as unknown as Record<string, unknown>));
    // Recipe of the day in the Telegram channel, when the bot and the channel are set.
    const token = typeof environment.TELEGRAM_BOT_TOKEN === "string" ? environment.TELEGRAM_BOT_TOKEN.trim() : "";
    const channel = typeof environment.TELEGRAM_CHANNEL_ID === "string" ? environment.TELEGRAM_CHANNEL_ID.trim() : "";
    if (token && channel) context.waitUntil(sendCalls(token, [dailyPost(channel)]));
  },
};

export default worker;
