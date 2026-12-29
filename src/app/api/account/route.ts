import { handleAccountGet, handleAccountPost } from "@/lib/account/handler";
import { checkSharedRateLimit, getRateLimiter, getRateLimitKey } from "@/lib/rate-limit";
import { workerEnvironment } from "@/lib/worker-env";

export const dynamic = "force-dynamic";

// Sign-in codes and code checks share the platform limit (5 a minute per visitor), so a code cannot be guessed.
async function limited(request: Request) {
  const rate = await checkSharedRateLimit(`account:${getRateLimitKey(request)}`, getRateLimiter(await workerEnvironment(), "LEAD_RATE_LIMIT"));
  return rate.allowed ? null : Response.json({ ok: false, error: { code: "RATE_LIMITED", message: "Please wait a minute and try again." } },
    { status: 429, headers: { "Cache-Control": "no-store", "Retry-After": String(rate.retryAfterSeconds) } });
}

export async function GET(request: Request) { return handleAccountGet(request); }
export async function POST(request: Request) { return (await limited(request)) ?? handleAccountPost(request); }
