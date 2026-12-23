import assert from "node:assert/strict";
import test from "node:test";

import {
  composeSampleMessage,
  SAMPLE_LINES,
  SAMPLE_LINE_SLUGS,
  sampleBusinessNote,
  type SampleLine,
} from "../src/lib/sample-request";

const lines: readonly SampleLine[] = [
  { slug: "chocolate", name: "Chocolate" },
  { slug: "matcha", name: "Matcha" },
  { slug: "raf-coffee", name: "Raf Coffee" },
];

test("every chip resolves to a product that exists", () => {
  assert.equal(SAMPLE_LINES.length, SAMPLE_LINE_SLUGS.length);
  for (const slug of SAMPLE_LINE_SLUGS) {
    const line = SAMPLE_LINES.find((entry) => entry.slug === slug);
    assert.ok(line, `${slug} is missing from the catalogue`);
    assert.ok(line.name.trim().length > 0, `${slug} has no name`);
  }
});

test("the chosen lines and the note travel as one message", () => {
  assert.equal(
    composeSampleMessage(lines, ["chocolate", "matcha"], "Dubai, 3 outlets"),
    "Lines: Chocolate, Matcha\nDubai, 3 outlets",
  );
});

test("either half stands on its own", () => {
  assert.equal(composeSampleMessage(lines, ["matcha"], ""), "Lines: Matcha");
  assert.equal(composeSampleMessage(lines, [], "Call me on Sunday"), "Call me on Sunday");
  assert.equal(composeSampleMessage(lines, [], "   "), "");
  assert.equal(composeSampleMessage(lines, [], ""), "");
});

test("the message follows the chip order, not the order they were clicked", () => {
  assert.equal(
    composeSampleMessage(lines, ["raf-coffee", "chocolate"], ""),
    "Lines: Chocolate, Raf Coffee",
  );
});

test("a slug that is not on the list is ignored rather than echoed", () => {
  assert.equal(composeSampleMessage(lines, ["sugar-free"], "note"), "note");
  assert.equal(composeSampleMessage(lines, ["<script>"], ""), "");
});

test("the kind of business and the volume reach the team inside the message", () => {
  assert.equal(composeSampleMessage(lines, ["matcha"], sampleBusinessNote("Chain", "More than 300")), "Lines: Matcha\nBusiness: Chain\nCups a day: More than 300");
  assert.equal(sampleBusinessNote("", ""), "");
});
