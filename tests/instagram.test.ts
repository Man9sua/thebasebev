import assert from "node:assert/strict";
import test from "node:test";
import { feedPicture, feedPosts, instagramAccount, instagramImageUrl, instagramPosts } from "../src/lib/instagram";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const account = { token: "page", accountId: "178" };

function memoryDb() {
  let row: { token: string; account_id: string; source: string } | null = null;
  return {
    prepare(sql: string) {
      return {
        bind(...values: (string | number)[]) {
          return {
            async first<T>() { return (sql.startsWith("SELECT") ? row : null) as T | null; },
            async run() { if (sql.startsWith("INSERT")) row = { token: String(values[0]), account_id: String(values[1]), source: String(values[2]) }; },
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
  assert.deepEqual(await instagramPosts(account, fetcher), [
    { id: "1", permalink: "https://www.instagram.com/p/a/", video: false, alt: "Iced Mont Blanc" },
    { id: "2", permalink: "https://www.instagram.com/reel/b/", video: true, alt: "The Base on Instagram" },
  ]);
});

test("a video shows its cover, a photo its picture, a bad id nothing", async () => {
  const video = (async () => json({ media_type: "VIDEO", media_url: "https://cdn/v.mp4", thumbnail_url: "https://cdn/v.jpg" })) as typeof fetch;
  const photo = (async () => json({ media_type: "IMAGE", media_url: "https://cdn/p.jpg" })) as typeof fetch;
  assert.equal(await instagramImageUrl(account, "5", video), "https://cdn/v.jpg");
  assert.equal(await instagramImageUrl(account, "5", photo), "https://cdn/p.jpg");
  assert.equal(await instagramImageUrl(account, "../me", photo), null);
});

test("the user token is traded once for the linked Page token, a new secret starts over", async () => {
  const db = memoryDb();
  let calls = 0;
  const fetcher = (async () => { calls += 1; return json({ data: [
    { access_token: "other-page" },
    { access_token: `page-${calls}`, instagram_business_account: { id: "178" } },
  ] }); }) as typeof fetch;
  const environment: Record<string, unknown> = { SHOP_ORDERS: db, INSTAGRAM_ACCESS_TOKEN: "user-token-aaaaaaaaaaaaaaaa" };
  assert.deepEqual(await instagramAccount(environment, fetcher), { token: "page-1", accountId: "178" });
  assert.deepEqual(await instagramAccount(environment, fetcher), { token: "page-1", accountId: "178" });
  assert.equal(calls, 1);
  environment.INSTAGRAM_ACCESS_TOKEN = "user-token-bbbbbbbbbbbbbbbb";
  assert.deepEqual(await instagramAccount(environment, fetcher), { token: "page-2", accountId: "178" });
});

test("no secret means no feed", async () => {
  assert.equal(await instagramAccount({}), null);
});

test("a Behold feed gives the posts and their medium pictures", async () => {
  const fetcher = (async (url: string) => {
    assert.equal(url, "https://feeds.behold.so/abc");
    return json({ posts: [
      { id: "11", permalink: "https://www.instagram.com/p/x/", mediaType: "IMAGE", prunedCaption: "Iced Mont Blanc", sizes: { medium: { mediaUrl: "https://behold.pictures/m.webp" } } },
      { id: "12", permalink: "https://www.instagram.com/reel/y/", mediaType: "VIDEO", thumbnailUrl: "https://behold.pictures/t.jpg" },
      { id: "13", permalink: "https://www.instagram.com/p/z/", mediaType: "IMAGE" },
    ] });
  }) as unknown as typeof fetch;
  const posts = await feedPosts({}, fetcher, "abc");
  assert.deepEqual(posts.map((post) => post.id), ["11", "12"]);
  assert.equal(posts[0].alt, "Iced Mont Blanc");
  assert.equal(await feedPicture({}, "12", fetcher, "abc"), "https://behold.pictures/t.jpg");
  assert.equal(await feedPicture({}, "13", fetcher, "abc"), null);
});
