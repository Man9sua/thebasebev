// Webhook for the Telegram bot. Telegram signs each call with the secret set at setWebhook;
// anything without it is dropped. Sample requests go to Odoo through the server lead path.
import { handleUpdate, sendCalls, type TgUpdate } from "@/lib/telegram-bot";
import { deliverServerLead, leadUpstreamFromEnv } from "@/lib/server-lead";
import { workerEnvironment } from "@/lib/worker-env";

const text = (env: Record<string, unknown>, name: string) => (typeof env[name] === "string" ? (env[name] as string).trim() : "");

export async function POST(request: Request) {
  const env = await workerEnvironment();
  const token = text(env, "TELEGRAM_BOT_TOKEN");
  const secret = text(env, "TELEGRAM_WEBHOOK_SECRET");
  if (!token || !secret) return new Response(null, { status: 503 });
  if (request.headers.get("x-telegram-bot-api-secret-token") !== secret) return new Response(null, { status: 401 });

  let update: TgUpdate;
  try {
    update = (await request.json()) as TgUpdate;
  } catch {
    return new Response(null, { status: 200 });
  }
  const upstream = leadUpstreamFromEnv(env);
  const calls = await handleUpdate(update, {
    deliverLead: async (lead) => {
      await deliverServerLead(lead, upstream);
      return true;
    },
  });
  await sendCalls(token, calls);
  // Always 200: a non-2xx makes Telegram resend the same update.
  return new Response(null, { status: 200, headers: { "Cache-Control": "no-store" } });
}

export function GET() {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}
