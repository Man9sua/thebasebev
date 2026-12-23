import assert from "node:assert/strict";
import test from "node:test";
import { checkRateLimit, checkSharedRateLimit, getRateLimiter, resetRateLimits } from "../src/lib/rate-limit";

function fakeLimiter(answers: boolean[]) {
  const keys: string[] = [];
  return {
    keys,
    limit: async ({ key }: { key: string }) => {
      keys.push(key);
      return { success: answers.shift() ?? true };
    },
  };
}

test("the shared counter is used when the Worker has one", async () => {
  const limiter = fakeLimiter([true, false]);
  assert.deepEqual(await checkSharedRateLimit("1.2.3.4", limiter), { allowed: true, retryAfterSeconds: 0 });
  assert.deepEqual(await checkSharedRateLimit("1.2.3.4", limiter), { allowed: false, retryAfterSeconds: 60 });
  assert.deepEqual(limiter.keys, ["1.2.3.4", "1.2.3.4"], "Counted per caller, not per isolate");
});

test("without a binding, and when one throws, the in-memory counter still holds the line", async () => {
  resetRateLimits();
  const results = [];
  for (let attempt = 0; attempt < 7; attempt += 1) results.push((await checkSharedRateLimit("5.6.7.8", undefined)).allowed);
  assert.deepEqual(results, [true, true, true, true, true, false, false]);

  resetRateLimits();
  const broken = { limit: async () => { throw new Error("binding unavailable"); } };
  assert.equal((await checkSharedRateLimit("9.9.9.9", broken)).allowed, true, "A broken binding must not take the form down");
  for (let attempt = 0; attempt < 5; attempt += 1) await checkSharedRateLimit("9.9.9.9", broken);
  assert.equal((await checkSharedRateLimit("9.9.9.9", broken)).allowed, false, "It falls back to counting, not to waving everything through");
});

test("a binding is only used when it is really there", () => {
  assert.equal(getRateLimiter(undefined, "LEAD_RATE_LIMIT"), undefined);
  assert.equal(getRateLimiter({}, "LEAD_RATE_LIMIT"), undefined);
  assert.equal(getRateLimiter({ LEAD_RATE_LIMIT: "yes please" }, "LEAD_RATE_LIMIT"), undefined, "A var of the same name is not a limiter");
  const limiter = fakeLimiter([]);
  assert.equal(getRateLimiter({ LEAD_RATE_LIMIT: limiter }, "LEAD_RATE_LIMIT"), limiter);
});

test("the window stays five a minute", () => {
  resetRateLimits();
  const start = 1_700_000_000_000;
  for (let attempt = 0; attempt < 5; attempt += 1) assert.equal(checkRateLimit("a", start).allowed, true);
  assert.equal(checkRateLimit("a", start).allowed, false);
  assert.equal(checkRateLimit("a", start + 60_001).allowed, true, "A new window opens after a minute");
});
