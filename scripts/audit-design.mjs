// Design-system check (docs/design-system.md): 13 key pages x 390 and 1440 px.
// Fails on non-standard buttons, decorative arrows or em dashes, browser-blue links,
// fonts other than Exo, horizontal scroll, or first-screen CLS above 0.05.
// Usage: node scripts/audit-design.mjs http://127.0.0.1:3000 [--verbose]
import { chromium } from "@playwright/test";

const base = (process.argv[2] || "http://127.0.0.1:3000").replace(/\/$/, "");
const verbose = process.argv.includes("--verbose");
export const DESIGN_PAGES = [
  "/ae", "/ae/shop", "/ae/quick-order", "/ae/matcha", "/ae/chocolate", "/ae/matcha/matcha-classic-500g",
  "/ae/recipes", "/ae/recipes/iced-hojicha-cheese-cream", "/ae/contacts", "/ae/faq", "/ae/delivery-returns", "/ae/showroom", "/ae/academy", "/ae/for-chains", "/ae/for-coffee-shops", "/ae/solutions", "/ae/for-hotels", "/ae/retail", "/ae/prices", "/ae/for-restaurants", "/ae/horeca", "/ae/our-story", "/ae/factory", "/ae/masterclasses", "/ae/downloads", "/ae/base-vs-syrup-vs-scratch", "/ae/resources/tools", "/ae/menu-check", "/ae/chain-calculator", "/ae/request-samples", "/ae/my-menu", "/ae/ru/private-labeling", "/ae/garnish",
  "/ae/distributors", "/ae/rnd", "/ae/about-us", "/ae/private-labeling", "/ae/flavour-house", "/checkout",
  // A sellable flavour whose pack shot is not taken yet: it is indexable, so its
  // one-column layout has to hold up at every width like any other page.
  "/ae/at-home/at-home-chocolate-mocha-150g",
];
// 390 and 1440 alone let the home page ship with 33px of horizontal overflow at
// 768: the grid went to four columns and the numbers to 72px at that exact width,
// and neither audited size crossed it. 320 is the narrowest phone still in use,
// 768 and 1024 are the two tablet orientations, 1100 is our own column switch.
const WIDTHS = [320, 390, 768, 1024, 1100, 1440];

function inPage() {
  const problems = [];
  const px = (v) => parseFloat(v) || 0;
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0 && !el.closest("[aria-hidden='true'],[inert],[hidden]");
  };
  const label = (el) => `${el.tagName.toLowerCase()}.${String(el.className).split(" ")[0]} "${(el.innerText || el.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40)}"`;
  const transparent = (c) => c === "transparent" || /rgba\(\d+, \d+, \d+, 0\)/.test(c);
  const RED = "rgb(227, 20, 27)";
  const WHITE = "rgb(255, 255, 255)";

  for (const el of document.querySelectorAll("a, button, [role='button'], input[type='submit']")) {
    if (!visible(el) || el.closest("#site-menu:not([aria-hidden='false'])")) continue;
    const s = getComputedStyle(el);
    const text = (el.innerText || el.value || "").trim();
    if (!text) continue; // icon buttons, dots
    if (el.matches("[aria-pressed], [role='radio'], [role='tab'], [data-chip]")) continue; // chips have their own rule
    const hasFill = !transparent(s.backgroundColor);
    const hasBorder = px(s.borderTopWidth) >= 1 && s.borderTopStyle !== "none";
    const h = el.getBoundingClientRect().height;
    const w = el.getBoundingClientRect().width;
    // Cards (tall) and round icon links (square) are not buttons.
    const looksLikeButton = (hasFill || hasBorder) && h >= 30 && h <= 70 && w > h * 1.3 && px(s.borderTopLeftRadius) >= 12;
    // An element that declares itself outside the button system: the skip link is
    // off screen until it takes focus and belongs to no visual variant.
    if (el.closest("[data-not-a-button]")) continue;
    if (!looksLikeButton) {
      if (s.color === "rgb(0, 0, 238)") problems.push(`browser-blue link ${label(el)}`);
      continue;
    }
    const issues = [];
    if (px(s.borderTopLeftRadius) < 100) issues.push(`radius ${s.borderTopLeftRadius}`);
    // --ds-small: 15 px on a phone to 16 px on a laptop.
    if (px(s.fontSize) < 14.9 || px(s.fontSize) > 16.1) issues.push(`font ${s.fontSize}`);
    if (s.fontWeight !== "600") issues.push(`weight ${s.fontWeight}`);
    if (s.textTransform !== "none") issues.push(s.textTransform);
    if (![40, 48, 52].includes(Math.round(h))) issues.push(`height ${Math.round(h)}`);
    // The nearest painted ancestor, to tell a dark band from the page itself.
    const lumOf = (colour) => {
      const parts = (colour.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
      return parts.length === 3 ? (0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2]) / 255 : 0.5;
    };
    // A dark band paints itself and writes on itself in white, so its own text
    // colour tells us the surface is dark even when the paint is a gradient and
    // backgroundColor reads as transparent.
    let behind = el.parentElement, onDark = false;
    while (behind) {
      const ground = getComputedStyle(behind);
      if (!transparent(ground.backgroundColor)) { onDark = lumOf(ground.backgroundColor) < 0.3; break; }
      if (ground.backgroundImage !== "none") { onDark = lumOf(ground.color) > 0.7; break; }
      behind = behind.parentElement;
    }
    // Red is the site-wide action in the header; Ink is the main action inside a
    // page. On a dark band the same button is inverted, because an ink fill on
    // near-black is a button nobody can see.
    const primary = ([RED, "rgb(0, 0, 0)", "rgb(14, 14, 14)"].includes(s.backgroundColor) && s.color === WHITE)
      || (onDark && s.backgroundColor === WHITE && lumOf(s.color) < 0.12);
    // 1.5 px borders compute as 1 px at device pixel ratio 1; text and border are Ink, or white on dark.
    const rgb = (s.color.match(/\d+(\.\d+)?/g) || []).slice(0, 3).map(Number);
    const lum = rgb.length === 3 ? (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 : 0.5;
    const secondary = !hasFill && hasBorder && px(s.borderTopWidth) >= 1 && px(s.borderTopWidth) <= 2 && (lum < 0.12 || lum > 0.9);
    // A disabled control is meant to look muted, so it is held to the shape of a
    // button, not to the palette of one.
    const off = el.matches(":disabled, [aria-disabled='true']");
    if (!off && !primary && !secondary) issues.push(`variant bg ${s.backgroundColor} color ${s.color} border ${s.borderTopWidth}`);
    if (issues.length) problems.push(`button ${label(el)}: ${issues.join(", ")}`);
  }

  for (const el of document.querySelectorAll("[aria-pressed], [data-chip]")) {
    if (!visible(el) || !(el.textContent || "").trim()) continue;
    const s = getComputedStyle(el);
    const h = Math.round(el.getBoundingClientRect().height);
    const issues = [];
    // 36 px with a mouse, 44 px on a phone where a thumb presses it (design-system.css).
    if (h !== (window.innerWidth <= 767 ? 44 : 36)) issues.push(`height ${h}`);
    // --ds-caption: 13 px on a phone to 14 px on a laptop.
    if (px(s.fontSize) < 12.9 || px(s.fontSize) > 14.1) issues.push(`font ${s.fontSize}`);
    if (s.textTransform !== "none") issues.push(s.textTransform);
    if (px(s.borderTopLeftRadius) < 100) issues.push(`radius ${s.borderTopLeftRadius}`);
    if (issues.length) problems.push(`chip ${label(el)}: ${issues.join(", ")}`);
  }

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const fonts = new Set();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const value = node.nodeValue || "";
    const el = node.parentElement;
    if (!el || !value.trim() || el.closest("script, style, noscript") || !visible(el)) continue;
    if (/[→←↗·]|—/.test(value)) problems.push(`decorative arrow, middle dot or em dash in ${label(el)}: "${value.trim().slice(0, 50)}"`);
    const family = getComputedStyle(el).fontFamily.split(",")[0].replace(/["']/g, "").trim();
    if (!/exo/i.test(family)) fonts.add(family);
  }
  for (const family of fonts) problems.push(`font family ${family}`);
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) {
    problems.push(`horizontal scroll ${document.documentElement.scrollWidth} > ${document.documentElement.clientWidth}`);
  }
  return problems;
}

// Same as the other browser scripts: without CHROME_PATH use the chromium
// Playwright installs, so a runner with its own Chrome can point at it.
const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
);
let failures = 0;
for (const width of WIDTHS) {
  const context = await browser.newContext({ viewport: { width, height: width < 800 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: width < 800, hasTouch: width < 800 });
  await context.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__cls += entry.value;
    }).observe({ type: "layout-shift", buffered: true });
  });
  for (const path of DESIGN_PAGES) {
    const page = await context.newPage();
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500);
    const cls = await page.evaluate(() => window.__cls);
    const problems = await page.evaluate(inPage);
    if (cls > 0.05) problems.push(`CLS ${cls.toFixed(3)}`);
    const unique = [...new Set(problems)];
    if (unique.length) {
      failures += unique.length;
      console.log(`\n${path} @ ${width}px: ${unique.length} problem(s)`);
      for (const problem of unique.slice(0, verbose ? 500 : 12)) console.log(`  ${problem}`);
    }
    await page.close();
  }
  await context.close();
}
await browser.close();
if (failures) {
  console.error(`\nDesign audit failed: ${failures} problem(s).`);
  process.exit(1);
}
console.log(`Design audit passed: ${DESIGN_PAGES.length} pages x ${WIDTHS.length} widths.`);
