const MAX_BODY_BYTES = 64 * 1024;
const ODOO_TIMEOUT_MS = 8_000;
const encoder = new TextEncoder();
const responseHeaders = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex, nofollow",
};

function authorized(request, expected) {
  if (!expected) return false;
  const actual = encoder.encode(request.headers.get("Authorization") ?? "");
  const wanted = encoder.encode(`Bearer ${expected}`);
  return actual.length === wanted.length && crypto.subtle.timingSafeEqual(actual, wanted);
}

async function handleLead(request, env) {
  const requestId = crypto.randomUUID();

  function result(status, outcome, upstreamStatus = null) {
    console.info(JSON.stringify({ scope: "production-lead-relay", requestId, outcome, upstreamStatus }));
    const body = status === 200 ? { ok: true, requestId } : { ok: false, error: outcome, requestId };
    return Response.json(body, { status, headers: responseHeaders });
  }

  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { ...responseHeaders, Allow: "POST" } });
  }
  if (!authorized(request, env.LEAD_API_KEY)) return result(401, "unauthorized");

  if (Number(request.headers.get("Content-Length")) > MAX_BODY_BYTES) {
    return result(413, "payload_too_large");
  }

  const rawBody = await request.arrayBuffer();
  if (rawBody.byteLength > MAX_BODY_BYTES) return result(413, "payload_too_large");
  try {
    const body = JSON.parse(new TextDecoder().decode(rawBody));
    const required = [body?.request_id, body?.formname];
    if (!required.every(value => typeof value === "string" && value.trim())) {
      return result(400, "invalid_payload");
    }
  } catch {
    return result(400, "invalid_payload");
  }

  const endpoint = URL.parse(env.ODOO_WEBHOOK);
  if (endpoint?.protocol !== "https:" || endpoint.username || endpoint.password) {
    return result(503, "upstream_unavailable");
  }

  const signal = AbortSignal.timeout(ODOO_TIMEOUT_MS);
  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: rawBody,
      redirect: "manual",
      cache: "no-store",
      signal,
    });

    if (!upstream.ok || (await upstream.json())?.status !== "ok") {
      return result(502, "upstream_rejected", upstream.status);
    }
    return result(200, "delivered", upstream.status);
  } catch {
    return signal.aborted ? result(504, "upstream_timeout") : result(502, "upstream_unreachable");
  }
}

export default { fetch: handleLead };
