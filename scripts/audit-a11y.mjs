// Accessibility audit: axe-core against a running site.
//
// It exists because the failures it catches are invisible in review. A link
// that differs from its sentence by colour alone, a numeral at 2.99:1, an
// aria-label that hides the text under it: all of them look fine on a good
// screen and none of them survive a contrast check.
//
// Usage: npm run audit:a11y -- https://thebasebev.com
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const target = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");

// One page per template, plus a distributor market, because market pages
// render different contacts and have failed differently before.
const PAGES = [
  "/ae",
  "/ae/shop",
  "/ae/chocolate",
  "/ae/contacts",
  "/ae/distributors",
  "/ae/flavour-house",
  "/ae/recipes",
  "/ae/resources",
  "/sa/contacts",
  // The Arabic section: right to left, its own type and its own form.
  "/sa/ar",
  "/sa/ar/samples",
  "/ae/ar",
  "/ae/ar/matcha",
  "/ae/ru/distributors",
  "/ae/ms/request-samples",
];

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

const executablePath = process.env.BROWSER_EXECUTABLE || undefined;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
let failed = 0;

for (const route of PAGES) {
  const context = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await context.newPage();
  try {
    await page.goto(target + route, { waitUntil: "networkidle", timeout: 60000 });
    // The market block and the cookie banner mount after hydration, and both
    // have carried violations of their own.
    await page.waitForTimeout(1200);
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();

    if (violations.length === 0) {
      console.log(`PASS ${route}`);
    } else {
      failed += violations.length;
      console.log(`FAIL ${route}`);
      for (const violation of violations) {
        console.log(`  ${violation.id} (${violation.impact}, ${violation.nodes.length} nodes): ${violation.help}`);
        for (const node of violation.nodes.slice(0, 2)) {
          console.log(`    ${node.html.slice(0, 120).replace(/\s+/g, " ")}`);
        }
      }
    }
  } finally {
    await context.close();
  }
}

await browser.close();

if (failed > 0) {
  console.error(`\nAccessibility audit failed: ${failed} violation types across ${PAGES.length} pages.`);
  process.exit(1);
}

console.log(`\nAccessibility audit passed: ${PAGES.length} pages, no WCAG 2.1 AA violations.`);
