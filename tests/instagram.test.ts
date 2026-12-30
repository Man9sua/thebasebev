import assert from "node:assert/strict";
import test from "node:test";
import { instagramImageUrl, instagramPosts, instagramToken, refreshInstagramToken } from "../src/lib/instagram";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function memoryDb() {
  const rows = new Map<number, { token: string; refreshed_at: number }>();
  return {
    rows,
    prepare(sql: string) {
      return {
        bind(...values: (string | number)[]) {
          return {
            async first<T>() { return (sql.startsWith("SELECT") ? rows.get(1) ?? null : null) as T | null; },
            async run() { if (sql.startsWith("INSERT")) rows.set(1, { token: String(values[0]), refreshed_at: Number(values[1]) }); },
          };
        },
      };
    },
  };
}

test("posts keep only real Instagram links and get a short alt text without hashtags", async () => {
  const fetcher = (async () => json({ data: [
    { id: "1", caption: "Iced Mont Blanc\nmore text #coffee", media_type: "IMAGE", permalink: "https://www.instagram.com/p/a/" },
    { id: "2", caption: "", media_type: "VIDEO", permalink: "https://www.instagram.com/reel/b/" },
    { id: "x", permalink: "https://www.instagram.com/p/c/" },
    { id: "3", permalink: "https://evil.example/p" },
  ] })) as typeof fetch;
  const posts = await instagramPosts("t", fetcher);
  assert.deepEqual(posts, [
    { id: "1", permalink: "https://www.instagram.com/p/a/", video: false, alt: "Iced Mont Blanc" },
    { id: "2", permalink: "https://www.instagram.com/reel/b/", video: true, alt: "The Base on Instagram" },
  ]);
});

test("a video shows its cover, a photo its picture, a bad id nothing", async () => {
  const video = (async () => json({ media_type: "VIDEO", media_url: "https://cdn/v.mp4", thumbnail_url: "https://cdn/v.jpg" })) as typeof fetch;
  const photo = (async () => json({ media_type: "IMAGE", media_url: "https://cdn/p.jpg" })) as typeof fetch;
  assert.equal(await instagramImageUrl("t", "5", video), "https://cdn/v.jpg");
  assert.equal(await instagramImageUrl("t", "5", photo), "https://cdn/p.jpg");
  assert.equal(await instagramImageUrl("t", "../me", photo), null);
});

test("the cron refreshes the token at most once a week and the stored token wins", async () => {
  const db = memoryDb();
  const environment = { SHOP_ORDERS: db, INSTAGRAM_ACCESS_TOKEN: "first" };
  let calls = 0;
  const fetcher = (async () => { calls += 1; return json({ access_token: `new${calls}` }); }) as typeof fetch;
  await refreshInstagramToken(environment, fetcher, 1_000);
  assert.equal(await instagramToken(environment), "new1");
  await refreshInstagramToken(environment, fetcher, 1_000 + 24 * 60 * 60 * 1000);
  assert.equal(calls, 1);
  await refreshInstagramToken(environment, fetcher, 1_000 + 8 * 24 * 60 * 60 * 1000);
  assert.equal(await instagramToken(environment), "new2");
});

test("no token anywhere means no feed", async () => {
  assert.equal(await instagramToken({}), null);
});
