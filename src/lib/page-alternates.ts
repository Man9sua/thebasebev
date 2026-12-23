import { languageAlternates } from "@/i18n/languages";
import { arabicPageForEnglish, arabicUrl } from "@/lib/arabic-pages";
import { SELF_RENDERED_MARKETS } from "@/lib/markets";
import { publicPath, SITE_ORIGIN } from "@/lib/site-paths";

export function marketPath(code: string, route: string) {
  const prefix = `/${code.toLowerCase()}`;
  return route === "/" ? prefix : `${prefix}${route}`;
}

/** hreflang of one route: every country and language that has it. All of them print the same list. */
export function pageAlternates(route: string) {
  const languages: Record<string, string> = {
    "en-AE": `${SITE_ORIGIN}${publicPath(route)}`,
  };
  for (const code of SELF_RENDERED_MARKETS) {
    languages[`en-${code}`] = `${SITE_ORIGIN}${marketPath(code, route)}`;
  }

  // The six pages that also exist in Arabic. Without the pair, Google has an
  // Arabic page and an English page covering the same thing on one site and
  // picks whichever it likes.
  const arabic = arabicPageForEnglish(route);
  if (arabic) {
    languages["ar-SA"] = arabicUrl(arabic.slug);
  }

  Object.assign(languages, languageAlternates(route, SITE_ORIGIN));

  languages["x-default"] = languages["en-AE"];
  return languages;
}
