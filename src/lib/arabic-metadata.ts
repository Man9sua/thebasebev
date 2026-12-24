import type { Metadata } from "next";
import { ARABIC_PAGES, arabicUrl, type ArabicPage } from "@/lib/arabic-pages";
import { pageAlternates } from "@/lib/page-alternates";
import { shareImage } from "@/lib/site-pages";

/**
 * Title, description, canonical and hreflang for one Arabic page.
 *
 * The hreflang list is the one its English twins print. Google counts a link
 * between two versions only when both of them carry it, so a shorter list here
 * would switch the whole pair off. The share picture is its English twin's too:
 * these routes sit outside the catch-all that adds one to every other page.
 */
export function arabicMetadata(slug: ArabicPage["slug"]): Metadata {
  const page = ARABIC_PAGES.find((entry) => entry.slug === slug);
  if (!page) throw new Error(`No Arabic page for slug "${slug}"`);
  const { title, description, english } = page;
  const canonical = arabicUrl(slug);
  const image = shareImage(english);
  return {
    title,
    description,
    alternates: { canonical, languages: pageAlternates(english) },
    openGraph: { title, description, url: canonical, siteName: "The Base", locale: "ar_SA", images: [{ url: image }] },
    twitter: { card: "summary_large_image", images: [image] },
  };
}
