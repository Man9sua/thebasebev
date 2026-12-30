// A sign-in code has a million values, so what protects it is how few guesses one code allows.
// The per-visitor limit in the route does not cover many visitors sharing one challenge cookie:
// this counts guesses per challenge, in D1, so the total is the same from any number of addresses.

export type AttemptDatabase = { prepare(sql: string): { bind(...values: (string | number)[]): { first<T>(): Promise<T | null>; run(): Promise<unknown> } } };

export const MAX_CODE_ATTEMPTS = 5;

async function fingerprint(challenge: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(challenge)));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Counts this guess and says whether it may be checked. Throws when the database is not reachable. */
export async function allowCodeAttempt(db: AttemptDatabase, challenge: string, ttlMs: number, now = Date.now()) {
  await db.prepare("CREATE TABLE IF NOT EXISTS account_code_attempts (id TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires_at INTEGER NOT NULL)").bind().run();
  await db.prepare("DELETE FROM account_code_attempts WHERE expires_at < ?").bind(now).run();
  const row = await db.prepare("INSERT INTO account_code_attempts (id, attempts, expires_at) VALUES (?, 1, ?) ON CONFLICT(id) DO UPDATE SET attempts = attempts + 1 RETURNING attempts")
    .bind(await fingerprint(challenge), now + ttlMs).first<{ attempts: number }>();
  if (!row) throw new Error("ATTEMPT_NOT_COUNTED");
  return row.attempts <= MAX_CODE_ATTEMPTS;
}
