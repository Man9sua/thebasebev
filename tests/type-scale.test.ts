import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

// Text sizes come from the eight roles in src/styles/design-system.css (--ds-micro to --ds-h1).
// A pixel or rem value in a component brings back the 231 sizes the site had on 29 Dec 2026.
// Display headings above 64 px are artwork-sized and may keep their own clamp.
const LEGACY = new Set(["legacy-catalog.css", "legacy-repairs.css", "legacy-typography.css", "design-system.css", "design-tokens.css"]);

function cssFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return cssFiles(path);
    return name.endsWith(".css") && !LEGACY.has(name) ? [path] : [];
  });
}

const toPx = (value: string) => {
  const match = value.trim().match(/^(\d*\.?\d+)(px|rem)$/);
  return match ? Number(match[1]) * (match[2] === "rem" ? 16 : 1) : null;
};

test("components take text sizes from the type scale", () => {
  const loose: string[] = [];
  for (const file of cssFiles("src")) {
    for (const [, value] of readFileSync(file, "utf8").matchAll(/font-size:\s*([^;}!]+)/g)) {
      const clamp = value.match(/^clamp\(([^,]+),[^,]+,([^)]+)\)$/);
      const size = clamp ? toPx(clamp[2]) : toPx(value) ?? Number(value.match(/^calc\(\s*(\d*\.?\d+)\s*\*\s*var\(--[upk]\)\s*\)$/)?.[1] ?? NaN);
      if (size !== null && Number.isFinite(size) && size <= 64) loose.push(`${file}: ${value.trim()}`);
    }
  }
  assert.deepEqual(loose, []);
});
