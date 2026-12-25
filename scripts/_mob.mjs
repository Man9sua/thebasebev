import { chromium } from "playwright";
import fs from "node:fs";
const paths = fs.readFileSync("/tmp/mob.txt", "utf8").trim().split("\n");
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome" });
const ctx = await b.newContext({ viewport: { width: 360, height: 780 } });
for (const path of paths) {
  const p = await ctx.newPage();
  try {
    await p.goto("https://thebasebev.com" + path, { waitUntil: "load", timeout: 60000 });
    await p.waitForTimeout(600);
    const r = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const over = document.documentElement.scrollWidth - vw;
      const cut = [...document.querySelectorAll("main h1, main h2, main h3, main button, main a, main p, main li")].filter(e => {
        const s = getComputedStyle(e); if (s.display === "none" || s.visibility === "hidden") return false;
        const r = e.getBoundingClientRect(); if (r.width === 0) return false;
        const clipped = e.scrollWidth > e.clientWidth + 2 && (s.overflow.includes("hidden") || s.textOverflow === "ellipsis");
        const out = r.right > vw + 1 && !e.closest("[class*=track],[class*=rail],[class*=scroll],[class*=carousel],[class*=strip],[class*=Row],[class*=chips],[class*=gallery],[class*=tabs]");
        return clipped || out;
      }).slice(0, 3).map(e => `${e.tagName.toLowerCase()} "${e.textContent.trim().slice(0, 40)}"`);
      return { over, cut };
    });
    const f = [];
    if (r.over > 1) f.push(`hscroll ${r.over}px`);
    if (r.cut.length) f.push(`cut: ${r.cut.join(" | ")}`);
    if (f.length) console.log(path, f.join("; "));
  } catch (e) { console.log(path, "ERROR", e.message.slice(0, 60)); }
  await p.close();
}
console.log("done", paths.length);
await b.close();
