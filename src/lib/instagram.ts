// Instagram feed for the "Follow us" row. Everything runs on the Worker: the
// browser only ever sees our own /api/instagram routes, never a token.
//
// Access: Instagram API with Facebook Login. The owner pastes a long-lived
// Facebook user token (Graph API Explorer, then "Extend" in the Access Token
// Tool) into the INSTAGRAM_ACCESS_TOKEN secret once. On first use the Worker
// trades it for the token of the Facebook Page that @thebasebev is linked to:
// a Page token made from a long-lived user token does not expire. It is kept
// in D1 (SHOP_ORDERS, table created on first use) with the Instagram account id.

type Db = {
  prepare(sql: string): {
    bind(...values: (string | number)[]): {
      first<T>(): Promise<T | null>;
      run(): Promise<unknown>;
    };
  };
};

export type InstagramPost = {
  id: string;
  permalink: string;
  video: boolean;
  alt: string;
};

export type InstagramAccount = { token: string; accountId: string };

// Behold (behold.so) reads @thebasebev through its own published Instagram app,
// so the feed works while Meta blocks apps on our business portfolio. The feed
// address is public: it only lists posts that are public on Instagram anyway.
export const BEHOLD_FEED = "nf89df5f8B8ToU6XmZpO";

type BeholdPost = {
  id?: string;
  permalink?: string;
  mediaType?: string;
  prunedCaption?: string;
  caption?: string;
  sizes?: { medium?: { mediaUrl?: string } };
  mediaUrl?: string;
  thumbnailUrl?: string;
};

function beholdPicture(post: BeholdPost) {
  const src = post.sizes?.medium?.mediaUrl ?? (post.mediaType === "VIDEO" ? post.thumbnailUrl : post.mediaUrl);
  return src && src.startsWith("https://") ? src : null;
}

// The free Behold plan counts every feed request, and each tile's picture
// route needs the feed too, so one copy is kept per edge location for an hour.
async function beholdFeed(url: string, fetcher: typeof fetch) {
  const cache = (globalThis as { caches?: { default?: Cache } }).caches?.default;
  const hit = fetcher === fetch && cache ? await cache.match(url) : undefined;
  if (hit) return hit;
  const response = await fetcher(url);
  if (!response.ok) throw new Error(`Behold feed ${response.status}`);
  if (fetcher === fetch && cache) {
    const copy = new Response(response.clone().body, { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" } });
    await cache.put(url, copy).catch(() => undefined);
  }
  return response;
}

async function beholdPosts(feed: string, fetcher: typeof fetch) {
  const response = await beholdFeed(`https://feeds.behold.so/${feed}`, fetcher);
  const body = (await response.json()) as { posts?: BeholdPost[] };
  return (body.posts ?? []).filter((post) => /^\d+$/.test(post.id ?? "") && post.permalink?.startsWith("https://www.instagram.com/") && beholdPicture(post));
}

/** Posts from Behold when a feed is set, else from the Graph API. */
export async function feedPosts(environment: Record<string, unknown>, fetcher: typeof fetch = fetch, feed = BEHOLD_FEED): Promise<InstagramPost[]> {
  if (feed) {
    return (await beholdPosts(feed, fetcher)).slice(0, 12).map((post) => ({
      id: post.id!, permalink: post.permalink!, video: post.mediaType === "VIDEO", alt: altText(post.prunedCaption ?? post.caption),
    }));
  }
  const account = await instagramAccount(environment, fetcher);
  return account ? instagramPosts(account, fetcher) : [];
}

/** The picture of one post, from whichever source the feed uses. */
export async function feedPicture(environment: Record<string, unknown>, id: string, fetcher: typeof fetch = fetch, feed = BEHOLD_FEED): Promise<string | null> {
  if (!/^\d+$/.test(id)) return null;
  if (feed) {
    const post = (await beholdPosts(feed, fetcher)).find((item) => item.id === id);
    return post ? beholdPicture(post) : null;
  }
  const account = await instagramAccount(environment, fetcher);
  return account ? instagramImageUrl(account, id, fetcher) : null;
}

type GraphMedia = {
  id: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
};

const GRAPH = "https://graph.facebook.com/v27.0";
const POSTS = 12;

function database(environment: Record<string, unknown>) {
  return environment.SHOP_ORDERS as Db | undefined;
}

async function storedAccount(db: Db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS instagram_account (id INTEGER PRIMARY KEY CHECK (id = 1), token TEXT NOT NULL, account_id TEXT NOT NULL, source TEXT NOT NULL)").bind().run();
  return db.prepare("SELECT token, account_id, source FROM instagram_account WHERE id = 1").bind().first<{ token: string; account_id: string; source: string }>();
}

/** The Page token and Instagram account behind the user token in the secret. */
export async function pageAccount(userToken: string, fetcher: typeof fetch = fetch): Promise<InstagramAccount | null> {
  const response = await fetcher(`${GRAPH}/me/accounts?fields=access_token,instagram_business_account&limit=100&access_token=${encodeURIComponent(userToken)}`);
  if (!response.ok) return null;
  const body = (await response.json()) as { data?: { access_token?: string; instagram_business_account?: { id?: string } }[] };
  const page = (body.data ?? []).find((item) => item.access_token && /^\d+$/.test(item.instagram_business_account?.id ?? ""));
  return page ? { token: page.access_token!, accountId: page.instagram_business_account!.id! } : null;
}

export async function instagramAccount(environment: Record<string, unknown>, fetcher: typeof fetch = fetch): Promise<InstagramAccount | null> {
  const secret = typeof environment.INSTAGRAM_ACCESS_TOKEN === "string" ? environment.INSTAGRAM_ACCESS_TOKEN.trim() : "";
  if (!secret) return null;
  const db = database(environment);
  // The secret is remembered next to the Page token, so pasting a new secret starts over.
  const source = secret.slice(-16);
  const stored = db ? await storedAccount(db).catch(() => null) : null;
  if (stored && stored.source === source) return { token: stored.token, accountId: stored.account_id };
  const account = await pageAccount(secret, fetcher);
  if (account && db) {
    await db.prepare("INSERT INTO instagram_account (id, token, account_id, source) VALUES (1, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET token = excluded.token, account_id = excluded.account_id, source = excluded.source")
      .bind(account.token, account.accountId, source).run().catch(() => undefined);
  }
  return account;
}

function altText(caption: string | undefined) {
  const first = (caption ?? "").split("\n").map((line) => line.trim()).find(Boolean) ?? "";
  const clean = first.replace(/#[\p{L}\p{N}_]+/gu, "").replace(/\s+/g, " ").trim();
  return (clean.length > 120 ? `${clean.slice(0, 117)}...` : clean) || "The Base on Instagram";
}

/** Latest posts, newest first. Only real Instagram links are kept. */
export async function instagramPosts(account: InstagramAccount, fetcher: typeof fetch = fetch): Promise<InstagramPost[]> {
  const response = await fetcher(`${GRAPH}/${account.accountId}/media?fields=id,caption,media_type,permalink&limit=${POSTS}&access_token=${encodeURIComponent(account.token)}`);
  if (!response.ok) throw new Error(`Instagram feed ${response.status}`);
  const body = (await response.json()) as { data?: GraphMedia[] };
  return (body.data ?? [])
    .filter((item) => /^\d+$/.test(item.id) && item.permalink?.startsWith("https://www.instagram.com/"))
    .map((item) => ({ id: item.id, permalink: item.permalink!, video: item.media_type === "VIDEO", alt: altText(item.caption) }));
}

/** The picture of one post: the photo, the first photo of a carousel, or a video's cover. */
export async function instagramImageUrl(account: InstagramAccount, id: string, fetcher: typeof fetch = fetch): Promise<string | null> {
  if (!/^\d+$/.test(id)) return null;
  const response = await fetcher(`${GRAPH}/${id}?fields=media_type,media_url,thumbnail_url&access_token=${encodeURIComponent(account.token)}`);
  if (!response.ok) return null;
  const item = (await response.json()) as GraphMedia;
  const src = item.media_type === "VIDEO" ? item.thumbnail_url : item.media_url;
  return src && src.startsWith("https://") ? src : null;
}
