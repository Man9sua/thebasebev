import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import { allowCodeAttempt, MAX_CODE_ATTEMPTS, type AttemptDatabase } from "../src/lib/account/attempts";

// Real SQLite behind the D1 shape, so the statement itself is tested.
function database(): AttemptDatabase {
  const sqlite = new DatabaseSync(":memory:");
  return { prepare: (sql) => ({ bind: (...values) => ({
    first: async <T>() => (sqlite.prepare(sql).get(...values) ?? null) as T | null,
    run: async () => sqlite.prepare(sql).run(...values),
  }) }) };
}
const TTL = 600_000;

test("one code allows five guesses in total, whoever sends them", async () => {
  const db = database();
  for (let i = 0; i < MAX_CODE_ATTEMPTS; i++) assert.equal(await allowCodeAttempt(db, "challenge.a", TTL, 1000), true);
  assert.equal(await allowCodeAttempt(db, "challenge.a", TTL, 1000), false);
  assert.equal(await allowCodeAttempt(db, "challenge.a", TTL, 2000), false);
});

test("a new code starts again, and old counters are cleaned away", async () => {
  const db = database();
  for (let i = 0; i <= MAX_CODE_ATTEMPTS; i++) await allowCodeAttempt(db, "challenge.a", TTL, 1000);
  assert.equal(await allowCodeAttempt(db, "challenge.b", TTL, 1000), true);
  await allowCodeAttempt(db, "challenge.c", TTL, 1000 + TTL + 1);
  const left = await db.prepare("SELECT COUNT(*) AS n FROM account_code_attempts").bind().first<{ n: number }>();
  assert.equal(left?.n, 1);
});

test("guesses sent at the same moment are all counted", async () => {
  const db = database();
  const results = await Promise.all(Array.from({ length: 20 }, () => allowCodeAttempt(db, "challenge.a", TTL, 1000)));
  assert.equal(results.filter(Boolean).length, MAX_CODE_ATTEMPTS);
});
