// Instagram feed for the "Follow us" row. Everything runs on the Worker: the
// browser only ever sees our own /api/instagram routes, never the token.
//
// Token: the owner pastes a long-lived Instagram token (Instagram API with
// Instagram Login) into the INSTAGRAM_ACCESS_TOKEN secret once. It lives 60
// days; the daily cron refreshes it and keeps the newest copy in D1
// (SHOP_ORDERS, table created on first use), so the secret never has to be
// touched again while the cron keeps running.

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

type GraphMedia = {
  id: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
};

const GRAPH = "https://graph.instagram.com";
const POSTS = 12;
// Refresh a week after the last refresh: well inside the 60 day life, and
// Instagram refuses to refresh a token younger than 24 hours.
const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

function database(environment: Record<string, unknown>) {
  return environment.SHOP_ORDERS as Db | undefined;
}

async function ensureTable(db: Db) {
  await db.prepare("CREATE TABLE IF NOT EXISTS instagram_token (id INTEGER PRIMARY KEY CHECK (id = 1), token TEXT NOT NULL, refreshed_at INTEGER NOT NULL)").bind().run();
}

async function storedToken(environment: Record<string, unknown>) {
  const db = database(environment);
  if (!db) return null;
  try {
    await ensureTable(db);
    return await db.prepare("SELECT token, refreshed_at FROM instagram_token WHERE id = 1").bind().first<{ token: string; refreshed_at: number }>();
  } catch {
    return null;
  }
}

export async function instagramToken(environment: Record<string, unknown>): Promise<string | null> {
  const stored = await storedToken(environment);
  if (stored?.token) return stored.token;
  const secret = environment.INSTAGRAM_ACCESS_TOKEN;
  return typeof secret === "string" && secret.trim() ? secret.trim() : null;
}

function altText(caption: string | undefined) {
  const first = (caption ?? "").split("\n").map((line) => line.trim()).find(Boolean) ?? "";
  const clean = first.replace(/#[\p{L}\p{N}_]+/gu, "").replace(/\s+/g, " ").trim();
  return (clean.length > 120 ? `${clean.slice(0, 117)}...` : clean) || "The Base on Instagram";
}

/** Latest posts, newest first. Posts without a picture to show are skipped. */
export async function instagramPosts(token: string, fetcher: typeof fetch = fetch): Promise<InstagramPost[]> {
  const url = `${GRAPH}/me/media?fields=id,caption,media_type,permalink&limit=${POSTS}&access_token=${encodeURIComponent(token)}`;
  const response = await fetcher(url);
  if (!response.ok) throw new Error(`Instagram feed ${response.status}`);
  const body = (await response.json()) as { data?: GraphMedia[] };
  return (body.data ?? [])
    .filter((item) => /^\d+$/.test(item.id) && item.permalink?.startsWith("https://www.instagram.com/"))
    .map((item) => ({ id: item.id, permalink: item.permalink!, video: item.media_type === "VIDEO", alt: altText(item.caption) }));
}

/** The picture of one post: the photo, the first photo of a carousel, or a video's cover. */
export async function instagramImageUrl(token: string, id: string, fetcher: typeof fetch = fetch): Promise<string | null> {
  if (!/^\d+$/.test(id)) return null;
  const response = await fetcher(`${GRAPH}/${id}?fields=media_type,media_url,thumbnail_url&access_token=${encodeURIComponent(token)}`);
  if (!response.ok) return null;
  const item = (await response.json()) as GraphMedia;
  const src = item.media_type === "VIDEO" ? item.thumbnail_url : item.media_url;
  return src && src.startsWith("https://") ? src : null;
}

/** Daily cron: refresh the long-lived token about once a week and keep the new one. */
export async function refreshInstagramToken(environment: Record<string, unknown>, fetcher: typeof fetch = fetch, now = Date.now()) {
  const db = database(environment);
  if (!db) return;
  const stored = await storedToken(environment);
  if (stored && now - stored.refreshed_at < REFRESH_AFTER_MS) return;
  const current = stored?.token ?? (typeof environment.INSTAGRAM_ACCESS_TOKEN === "string" ? environment.INSTAGRAM_ACCESS_TOKEN.trim() : "");
  if (!current) return;
  const response = await fetcher(`${GRAPH}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(current)}`);
  if (!response.ok) return;
  const body = (await response.json()) as { access_token?: string };
  if (!body.access_token) return;
  await ensureTable(db);
  await db.prepare("INSERT INTO instagram_token (id, token, refreshed_at) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET token = excluded.token, refreshed_at = excluded.refreshed_at").bind(body.access_token, now).run();
}
