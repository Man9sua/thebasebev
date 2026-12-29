import assert from "node:assert/strict";
import test from "node:test";
import { checkChallenge, makeChallenge, makeSession, readSession, newCode, CODE_TTL_MS, SESSION_TTL_MS } from "../src/lib/account/session";

const secret = "s".repeat(40);

test("a code signs in only with the right code, the right secret and before it expires", async () => {
  const now = 1_800_000_000_000;
  const code = "123456";
  const challenge = await makeChallenge(secret, "cafe@example.com", code, now);
  assert.equal(await checkChallenge(secret, challenge, code, now + 1000), "cafe@example.com");
  assert.equal(await checkChallenge(secret, challenge, "123457", now + 1000), null);
  assert.equal(await checkChallenge("x".repeat(40), challenge, code, now + 1000), null);
  assert.equal(await checkChallenge(secret, challenge, code, now + CODE_TTL_MS + 1), null);
  assert.equal(await checkChallenge(secret, undefined, code, now), null);
});

test("a session cookie cannot be forged or reused after it expires", async () => {
  const now = 1_800_000_000_000;
  const session = await makeSession(secret, "cafe@example.com", now);
  assert.equal(await readSession(secret, session, now + 1000), "cafe@example.com");
  const [body] = session.split(".");
  const forged = `${Buffer.from("boss@example.com|9999999999999").toString("base64url")}.${session.split(".")[1]}`;
  assert.equal(await readSession(secret, forged, now), null);
  assert.equal(await readSession(secret, `${body}.AAAA`, now), null);
  assert.equal(await readSession(secret, session, now + SESSION_TTL_MS + 1), null);
});

test("codes are six digits", () => {
  for (let i = 0; i < 50; i++) assert.match(newCode(), /^\d{6}$/);
});
