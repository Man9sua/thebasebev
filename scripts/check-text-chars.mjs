// Fails when visible-text characters banned by docs/design-system.md appear in source:
// the middle dot as a word separator, the em dash and decorative arrows.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOTS = ["src/components", "src/content", "src/data", "src/app"];
const EXTENSIONS = /\.(tsx|ts|json|md)$/;
// seo-text.ts strips these characters from generated titles, so it may name them.
const ALLOW = new Set(["src/lib/seo-text.ts"]);
const BANNED = [
  { re: /·/, name: "middle dot (use a comma or a new line)" },
  // "cafÃ©" sat on the live site for weeks: UTF-8 bytes read once as Latin-1.
  // The giveaway is Ã, Â or Ð before a punctuation or symbol character.
  { re: /[ÃÂÐ][\u0080-\u00bf\u2014\u2019\u00a9\u00ae]/, name: "mojibake (text decoded as Latin-1; retype the character in UTF-8)" },
];

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* walk(path);
    else if (EXTENSIONS.test(name)) yield path;
  }
}

const problems = [];
for (const root of ROOTS) {
  for (const file of walk(root)) {
    if (ALLOW.has(file)) continue;
    readFileSync(file, "utf8").split("\n").forEach((line, index) => {
      for (const { re, name } of BANNED) if (re.test(line)) problems.push(`${file}:${index + 1} ${name}: ${line.trim().slice(0, 80)}`);
    });
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} banned character(s).`);
  process.exit(1);
}
console.log("Text characters check passed.");
