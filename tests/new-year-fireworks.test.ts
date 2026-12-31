import assert from "node:assert/strict";
import test from "node:test";
import { inNewYearWindow } from "../src/components/site/NewYearFireworks";

test("the salute shows from 31 December to 3 January, Dubai time", () => {
  assert.equal(inNewYearWindow(new Date("2026-12-31T00:30:00Z")), true);
  assert.equal(inNewYearWindow(new Date("2027-01-03T19:00:00Z")), true);
  assert.equal(inNewYearWindow(new Date("2027-01-03T20:30:00Z")), false);
  assert.equal(inNewYearWindow(new Date("2026-12-30T19:00:00Z")), false);
});
