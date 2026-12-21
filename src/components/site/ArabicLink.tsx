"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useCountryCode } from "@/components/site/useCountryCode";
import { arabicPageForEnglish, arabicPath } from "@/lib/arabic-pages";

/**
 * The way into the Arabic section, shown only where it leads somewhere.
 *
 * Six pages exist in Arabic, so from one of those the link goes to its twin
 * and from anywhere else in the Saudi market to the Arabic home page. Outside
 * that market there is nothing to offer and the link is not rendered: an
 * Arabic page that answers with Saudi contacts is wrong for a buyer in Dubai.
 */
export function ArabicLink({ className }: { className?: string }) {
  const market = useCountryCode();
  const pathname = usePathname();

  if (market !== "SA") return null;

  const route = pathname.replace(/^\/sa/, "") || "/";
  if (route.startsWith("/ar")) return null;

  const twin = arabicPageForEnglish(route);

  return (
    <Link className={className} href={arabicPath(twin?.slug ?? "")} lang="ar" dir="rtl">
      العربية
    </Link>
  );
}
