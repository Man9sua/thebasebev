import { optOut, validStop, type OptOutDatabase } from "@/lib/abandoned-cart";
import { workerEnvironment } from "@/lib/worker-env";

export const dynamic = "force-dynamic";

const page = (text: string, status = 200) => new Response(
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>The Base</title></head><body style="font-family:Arial,sans-serif;max-width:520px;margin:80px auto;padding:0 16px;font-size:17px;line-height:1.5;color:#0e0e0e"><p>${text}</p><p><a href="https://thebasebev.com/" style="color:#0e0e0e">thebasebev.com</a></p></body></html>`,
  { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });

// The "do not send me these emails" link from basket reminders. Signed, so nobody can switch off someone else.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const email = (url.searchParams.get("e") ?? "").trim().toLowerCase();
  const signature = url.searchParams.get("s") ?? "";
  const env = await workerEnvironment();
  const secret = typeof env.ACCOUNT_SESSION_SECRET === "string" ? env.ACCOUNT_SESSION_SECRET.trim() : "";
  const db = env.SHOP_ORDERS as OptOutDatabase | undefined;
  if (!email || !signature || secret.length < 32 || !db || !(await validStop(secret, email, signature))) return page("This link is not valid. Write to sales@thebasebev.com and we will stop the emails.", 400);
  try { await optOut(db, email); } catch { return page("Something went wrong. Please try again, or write to sales@thebasebev.com.", 500); }
  return page("Done. We will not send you basket reminders again.");
}
