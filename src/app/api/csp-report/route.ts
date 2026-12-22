import { checkSharedRateLimit, getRateLimiter, getRateLimitKey } from "@/lib/rate-limit";
import { workerEnvironment } from "@/lib/worker-env";

/**
 * Where the browser posts what the report-only policy would have blocked.
 *
 * The answer is always 204: a report is not a request for anything, and a
 * body that fails to parse is still worth nothing to the sender. Only the
 * three fields that identify a violation are logged, because a report also
 * carries the page's own URL and a sample of its script, and a log is not the
 * place to accumulate either.
 */

const MAX_BODY_BYTES = 16 * 1024;

type Report = {
  "document-uri"?: unknown;
  "violated-directive"?: unknown;
  "effective-directive"?: unknown;
  "blocked-uri"?: unknown;
};

function noContent() {
  return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
}

function methodNotAllowed() {
  return new Response(null, {
    status: 405,
    headers: { Allow: "POST", "Cache-Control": "no-store" },
  });
}

export function GET() {
  return methodNotAllowed();
}

export const HEAD = GET;
export const PUT = GET;
export const PATCH = GET;
export const DELETE = GET;

function text(value: unknown): string | null {
  return typeof value === "string" && value.trim() !== "" ? value.trim().slice(0, 300) : null;
}

export async function POST(request: Request) {
  if (!(await checkSharedRateLimit(getRateLimitKey(request), getRateLimiter(await workerEnvironment(), "REPORT_RATE_LIMIT"))).allowed) return noContent();

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) return noContent();

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) return noContent();

  let report: Report | undefined;
  try {
    const parsed = JSON.parse(raw) as { "csp-report"?: Report };
    report = parsed?.["csp-report"];
  } catch {
    return noContent();
  }

  if (!report) return noContent();

  console.info(
    JSON.stringify({
      at: new Date().toISOString(),
      scope: "api/csp-report",
      documentUri: text(report["document-uri"]),
      directive: text(report["effective-directive"] ?? report["violated-directive"]),
      blockedUri: text(report["blocked-uri"]),
    }),
  );

  return noContent();
}
