import { chromium } from "playwright";
const pages = process.argv.slice(2);
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome" });
for (const path of pages) for (const [w, h, tag] of [[390, 844, "m"], [1440, 900, "d"]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  try {
    await p.goto("https://thebasebev.com" + path, { waitUntil: "load", timeout: 60000 });
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 100)); } window.scrollTo(0, 0); });
    await p.waitForTimeout(700);
    const r = await p.evaluate(() => {
      const vw = document.documentElement.clientWidth;
      const over = document.documentElement.scrollWidth - vw;
      const broken = [...document.images].filter(i => i.complete && i.naturalWidth === 0 && i.src).map(i => i.src.replace(location.origin, "")).slice(0, 4);
      const text = document.body.innerText;
      const odd = [/\bundefined\b/, /\bNaN\b/, /\[object/, /AED 0\.00(?! incl)/, /\{[a-z]+\}/].filter(re => re.test(text)).map(String);
      const h1 = document.querySelectorAll("h1").length;
      const smallTap = w => 0;
      return { over, broken, odd, h1, title: document.title.slice(0, 70) };
    });
    const flags = [];
    if (r.over > 1) flags.push(`hscroll ${r.over}px`);
    if (r.broken.length) flags.push(`broken img: ${r.broken.join(" ")}`);
    if (r.odd.length) flags.push(`odd text: ${r.odd.join(" ")}`);
    if (r.h1 !== 1) flags.push(`h1 count ${r.h1}`);
    console.log(`${path} ${tag}: ${flags.length ? flags.join("; ") : "ok"} | ${r.title}`);
    if (tag === "m") await p.screenshot({ path: `/tmp/live2/${path.replace(/\//g, "_")}-m.png`, fullPage: true });
  } catch (e) { console.log(`${path} ${tag}: ERROR ${e.message.slice(0, 80)}`); }
  await p.close();
}
await b.close();
