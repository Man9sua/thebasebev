import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome" });
for (const [w, tag] of [[390, "m"], [1440, "d"]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: 860 } });
  const blocked = [];
  await ctx.route(/\/api\/(leads|checkout|stripe|orders?)/, (r) => { blocked.push(r.request().url()); r.abort(); });
  await ctx.route(/stripe\.com/, (r) => { blocked.push(r.request().url()); r.abort(); });
  const p = await ctx.newPage();
  const log = (s) => console.log(`${tag}: ${s}`);
  await p.goto("https://thebasebev.com/ae/matcha/matcha-classic-500g", { waitUntil: "load" });
  await p.evaluate(() => { const c = [...document.querySelectorAll("button")].find(x => /^Accept/.test(x.textContent.trim())); c && c.click(); });
  const add = p.getByRole("button", { name: /add to cart|add to basket/i }).first();
  log(`add button: ${await add.count()} "${(await add.textContent())?.trim()}"`);
  await add.click(); await p.waitForTimeout(1500);
  await p.screenshot({ path: `/tmp/flow/1-added-${tag}.png` });
  const cartLink = p.locator('a[href$="/cart"], a[href*="/cart"]').first();
  log(`cart link: ${await cartLink.count()}`);
  await p.goto("https://thebasebev.com/ae/shop?cart=open", { waitUntil: "load" }); await p.waitForTimeout(2000);
  log(`cart: ${(await p.locator("[role=dialog], aside").filter({ hasText: /Matcha/ }).first().innerText().catch(() => "no dialog")).replace(/\s+/g, " ").slice(0, 300)}`);
  await p.screenshot({ path: `/tmp/flow/2-cart-${tag}.png`, fullPage: true });
  const checkout = p.getByRole("link", { name: /checkout/i }).or(p.getByRole("button", { name: /checkout/i })).first();
  log(`checkout control: ${await checkout.count()}`);
  if (await checkout.count()) { await checkout.click(); await p.waitForTimeout(2500); }
  log(`after checkout click: ${p.url()}`);
  await p.screenshot({ path: `/tmp/flow/3-checkout-${tag}.png`, fullPage: true });
  // Submit the checkout form empty to see the errors.
  const submit = p.locator("form button[type=submit]").last();
  if (await submit.count()) { await submit.click(); await p.waitForTimeout(1200); }
  log(`errors shown: ${JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('[role=alert], [aria-invalid=true], [class*=error]')].map(e => (e.getAttribute("name") || e.textContent || "").trim().slice(0, 60)).filter(Boolean).slice(0, 8)))}`);
  await p.screenshot({ path: `/tmp/flow/4-errors-${tag}.png`, fullPage: true });
  log(`blocked requests: ${blocked.length}`);
  await ctx.close();
}
await b.close();
