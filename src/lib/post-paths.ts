// Blog posts and glossary terms are stored under their Tilda paths
// (/tpost/<uid>-<slug>). Public URLs are /blog/<slug> and /glossary/<slug>;
// the old paths answer with a one-hop 301 (see legacy-post-redirects.json).

const LEGACY = /^\/tpost\/([a-z0-9]+)-([a-z0-9-]+)$/i;

export function legacyPostSlug(legacyPath: string) {
  const match = LEGACY.exec(legacyPath);
  return match ? { uid: match[1], slug: match[2].toLowerCase() } : undefined;
}

export function blogPublicPath(legacyPath: string) {
  const parsed = legacyPostSlug(legacyPath);
  return parsed ? `/blog/${parsed.slug}` : legacyPath;
}

export function glossaryPublicPath(legacyPath: string) {
  const parsed = legacyPostSlug(legacyPath);
  return parsed ? `/glossary/${parsed.slug}` : legacyPath;
}

export function withPublicCanonical(canonical: string | undefined, path: string, origin: string) {
  if (!canonical || /\/tpost\//.test(canonical)) return `${origin}${path}`;
  return canonical;
}
