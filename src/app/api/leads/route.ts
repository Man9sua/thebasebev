import { toTildaLeadPayload } from "@/lib/lead-forms";
import { validateLeadPayload } from "@/lib/leads";
import { checkSharedRateLimit, getRateLimiter, getRateLimitKey } from "@/lib/rate-limit";
import { workerEnvironment } from "@/lib/worker-env";

const FORWARD_TIMEOUT_MS = 10_000;
const MAX_BODY_BYTES = 64 * 1024;

type ErrorCode =
  | "method_not_allowed"
  | "payload_too_large"
  | "invalid_payload"
  | "forbidden_origin"
  | "rate_limited"
  | "lead_backend_unavailable"
  | "lead_delivery_failed"
  | "lead_delivery_timeout";

const USER_MESSAGES: Record<ErrorCode, string> = {
  method_not_allowed: "Something went wrong. Please try again.",
  payload_too_large: "Your message is too long. Please shorten it.",
  invalid_payload: "Please check the required fields.",
  forbidden_origin: "Something went wrong. Please try again.",
  rate_limited: "Too many attempts. Please wait a moment and try again.",
  lead_backend_unavailable:
    "Lead delivery is temporarily unavailable. Please contact us directly.",
  lead_delivery_failed: "Something went wrong. Please try again.",
  lead_delivery_timeout: "Something went wrong. Please try again.",
};

/**
 * A browser tells us which page the form was on. Our own pages are the only
 * ones allowed to post here: a form on someone else's site that pushes leads
 * into our pipeline is spam with our name on it. Clients that send no Origin
 * at all (server-to-server, curl, the deploy smoke test) are left alone, since
 * the header is a browser guarantee and not an authentication.
 */
function originAllowed(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  const bare = (host: string) => host.replace(/^www\./, "");

  try {
    return bare(new URL(origin).host) === bare(new URL(request.url).host);
  } catch {
    return false;
  }
}

function newRequestId(): string {
  return crypto.randomUUID();
}

function logLead(entry: {
  requestId: string;
  formType: string | null;
  route: string | null;
  outcome: string;
  upstreamStatus: number | null;
  durationMs: number;
}) {
  console.info(
    JSON.stringify({
      at: new Date().toISOString(),
      scope: "api/leads",
      ...entry,
    }),
  );
}

function fail(
  status: number,
  error: ErrorCode,
  requestId: string,
  extraHeaders?: Record<string, string>,
) {
  return Response.json(
    { ok: false, error, message: USER_MESSAGES[error], requestId },
    {
      status,
      headers: { "Cache-Control": "no-store", ...extraHeaders },
    },
  );
}

function methodNotAllowed() {
  return Response.json(
    { ok: false, error: "method_not_allowed" },
    {
      status: 405,
      headers: { Allow: "POST", "Cache-Control": "no-store" },
    },
  );
}

export function GET() {
  return methodNotAllowed();
}

export const HEAD = GET;
export const PUT = GET;
export const PATCH = GET;
export const DELETE = GET;

export async function POST(request: Request) {
  const requestId = newRequestId();
  const startedAt = Date.now();
  const receivedAt = new Date().toISOString();
  const done = (
    outcome: string,
    upstreamStatus: number | null,
    formType: string | null,
    route: string | null,
  ) =>
    logLead({
      requestId,
      formType,
      route,
      outcome,
      upstreamStatus,
      durationMs: Date.now() - startedAt,
    });

  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    done("payload_too_large", null, null, null);
    return fail(413, "payload_too_large", requestId);
  }

  if (!originAllowed(request)) {
    done("forbidden_origin", null, null, null);
    return fail(403, "forbidden_origin", requestId);
  }

  const rateLimit = await checkSharedRateLimit(getRateLimitKey(request), getRateLimiter(await workerEnvironment(), "LEAD_RATE_LIMIT"));
  if (!rateLimit.allowed) {
    done("rate_limited", null, null, null);
    return fail(429, "rate_limited", requestId, {
      "Retry-After": String(rateLimit.retryAfterSeconds),
    });
  }

  const raw = await request.text();
  if (raw.length > MAX_BODY_BYTES) {
    done("payload_too_large", null, null, null);
    return fail(413, "payload_too_large", requestId);
  }

  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    done("invalid_json", null, null, null);
    return fail(400, "invalid_payload", requestId);
  }

  const validation = validateLeadPayload(input);
  if (!validation.ok) {
    done("invalid_payload", null, null, null);
    return fail(400, "invalid_payload", requestId);
  }

  const lead = validation.data;
  const route = new URL(lead.submissionPage).pathname;

  if (lead.honeypotTripped) {
    done("honeypot", null, lead.formType, route);
    return Response.json(
      { ok: true, requestId },
      { status: 202, headers: { "Cache-Control": "no-store" } },
    );
  }

  const endpoint = process.env.LEAD_API_URL?.trim();
  if (!endpoint) {
    done("backend_not_configured", null, lead.formType, route);
    return fail(503, "lead_backend_unavailable", requestId);
  }

  let targetUrl: URL;
  try {
    targetUrl = new URL(endpoint);
  } catch {
    done("backend_misconfigured", null, lead.formType, route);
    return fail(503, "lead_backend_unavailable", requestId);
  }

  if (targetUrl.protocol !== "https:" && targetUrl.hostname !== "localhost") {
    done("backend_insecure", null, lead.formType, route);
    return fail(503, "lead_backend_unavailable", requestId);
  }

  const currentUrl = new URL(request.url);
  if (
    targetUrl.origin === currentUrl.origin &&
    targetUrl.pathname.replace(/\/$/, "") === currentUrl.pathname.replace(/\/$/, "")
  ) {
    done("backend_recursive", null, lead.formType, route);
    return fail(503, "lead_backend_unavailable", requestId);
  }

  const upstreamPayload = toTildaLeadPayload(lead, { requestId, receivedAt });

  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  const apiKey = process.env.LEAD_API_KEY?.trim();
  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FORWARD_TIMEOUT_MS);

  try {
    const upstream = await fetch(targetUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(upstreamPayload),
      cache: "no-store",
      signal: controller.signal,
    });

    if (!upstream.ok) {
      done("upstream_rejected", upstream.status, lead.formType, route);
      return fail(502, "lead_delivery_failed", requestId);
    }

    done("delivered", upstream.status, lead.formType, route);
    return Response.json(
      { ok: true, requestId },
      { status: 200, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "AbortError";
    done(timedOut ? "upstream_timeout" : "upstream_unreachable", null, lead.formType, route);
    return fail(
      timedOut ? 504 : 502,
      timedOut ? "lead_delivery_timeout" : "lead_delivery_failed",
      requestId,
    );
  } finally {
    clearTimeout(timeout);
  }
}
