// Points the bot at this site's webhook and sets its command menu. Safe to call by anyone:
// it can only ever point the bot at our own /api/telegram with the secret from the environment.
import { workerEnvironment } from "@/lib/worker-env";
import { SITE_ORIGIN } from "@/lib/site-paths";

const COMMANDS = {
  ru: [["recipes", "Рецепты"], ["samples", "Бесплатные образцы"], ["prices", "Цены"], ["where", "Где купить"]],
  en: [["recipes", "Recipes"], ["samples", "Free samples"], ["prices", "Prices"], ["where", "Where to buy"]],
};

export async function GET() {
  const env = await workerEnvironment();
  const token = typeof env.TELEGRAM_BOT_TOKEN === "string" ? env.TELEGRAM_BOT_TOKEN.trim() : "";
  const secret = typeof env.TELEGRAM_WEBHOOK_SECRET === "string" ? env.TELEGRAM_WEBHOOK_SECRET.trim() : "";
  if (!token || !secret) return Response.json({ ok: false, error: "not_configured" }, { status: 503 });
  const call = (method: string, body: Record<string, unknown>) => fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(10_000),
  }).then((r) => r.ok).catch(() => false);
  const webhook = await call("setWebhook", { url: `${SITE_ORIGIN}/api/telegram`, secret_token: secret, allowed_updates: ["message", "callback_query"] });
  const menus = await Promise.all([
    call("setMyCommands", { commands: COMMANDS.en.map(([command, description]) => ({ command, description })) }),
    call("setMyCommands", { commands: COMMANDS.ru.map(([command, description]) => ({ command, description })), language_code: "ru" }),
  ]);
  return Response.json({ ok: webhook && menus.every(Boolean), webhook }, { headers: { "Cache-Control": "no-store" } });
}
