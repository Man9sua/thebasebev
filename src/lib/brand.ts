const BRAND = /\b(?:THE BASE|The Base)\b(?! (?:BEVERAGE|Beverage))/g;

export function brandCase(text: string) {
  return text.replace(BRAND, "The Base");
}

export function brandCaseHtml(html: string) {
  let skip = 0;
  return html.replace(/(<[^>]*>)|([^<]+)/g, (whole, tag: string | undefined, text: string | undefined) => {
    if (tag) {
      if (/^<(script|style|title|h1)\b/i.test(tag)) skip += 1;
      else if (/^<\/(script|style|title|h1)\s*>/i.test(tag)) skip = Math.max(0, skip - 1);
      return whole;
    }
    return skip ? whole : brandCase(text ?? "");
  });
}

// The blog always writes the brand as "The Base" (owner's rule, Dec 2026).
// Only the brand forms are touched: "THE BASE", "The Base", "The Base". A plain
// "the base" (a drink base) stays as it is.
const BLOG_BRAND = /\b(?:THE BASE|[Tt]he Base)\b/g;

export function blogBrandCase(text: string) {
  return text.replace(BLOG_BRAND, "The Base");
}
