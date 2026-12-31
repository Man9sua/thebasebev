import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DistributorsPage } from "@/components/distributors/DistributorsPage";
import { DeliveryReturnsPage, FaqPage } from "@/components/help/HelpPages";
import { HELP_QUESTIONS } from "@/components/help/help-faq";
import { LinePage } from "@/components/product-page/pages/LinePage";
import { PrivateLabelPage } from "@/components/private-label/PrivateLabelPage";
import { LINE_HERO } from "@/data/line-hero";
import { LINE_PAGES } from "@/data/line-pages";
import { getProduct } from "@/data/products";
import { languagePath, TRANSLATED_ROUTES } from "@/i18n/languages";
import { translator, type Translator, type TranslatedLanguage } from "@/i18n/translate";
import { pageAlternates } from "@/lib/page-alternates";
import { lineSlug } from "@/lib/line-routes";
import { SITE_ORIGIN } from "@/lib/site-paths";
import { breadcrumbList, faqPage } from "@/lib/structured-data";
import { LanguageContacts, LanguageHome, LanguageSamples, LanguageShop } from "./LanguagePages";
import { LanguageShell } from "./LanguageShell";
import { ArabicSkuPage } from "./ArabicSkuPage";
import { LINE_SEARCH_AR } from "@/data/line-search-ar";
import { AR_SKU, AR_SKU_ROUTES } from "@/data/ar-sku";
import { findSkuPage } from "@/lib/sku-pages";

type RouteProps = { params: Promise<{ slug?: string[] }> };

// Title and description of every translated page that is not a product line.
const PAGE_META: Readonly<Record<string, readonly [title: string, description: string]>> = {
  "/": ["Drink ingredients for cafés and chains", "Bases for matcha, chocolate, coffee drinks, iced tea and lemonades. 600+ flavours from our own factory in the UAE. Free samples."],
  "/shop": ["Drink bases, syrups and toppings", "24 product lines for cafés: matcha, chocolate, chai latte, frappe, milkshakes, iced tea. Doses, flavours and prices."],
  "/distributors": ["Become a distributor of drink ingredients", "Up to 40% margin, 18 months shelf life, no cold room. Sample kit and training for your team."],
  "/private-labeling": ["Drinks under your brand", "Development and production of drink bases for your brand in the UAE. From 300 doypacks per flavour, production from 15 days after the sample is approved."],
  "/request-samples": ["Free samples for cafés", "Taste The Base matcha, chocolate, iced tea and other bases before you order. We send samples and recipes with doses."],
  "/contacts": ["Contacts and showroom in Dubai", "WhatsApp, phone and email of The Base. Showroom in Al Quoz, Dubai, Monday to Saturday 9:00 to 18:00."],
  "/faq": ["Questions about orders, delivery and products", "Payment, invoices, delivery in the UAE, returns, ingredients and allergens."],
  "/delivery-returns": ["Delivery and returns", "Next-day delivery in the UAE, free from AED 200. How to return a product within 14 days."],
};

const lineOf = (route: string) => (LINE_PAGES[lineSlug(route)] ? lineSlug(route) : null);

function metadataFor(t: Translator, lang: TranslatedLanguage, route: string): Metadata {
  const line = lineOf(route);
  const [title, general] = line
    ? [LINE_HERO[line].h1, `${t(LINE_PAGES[line].lead)} ${t("Free samples. We ship worldwide from our UAE factory.")}`]
    : [PAGE_META[route][0], t(PAGE_META[route][1])];
  // Arabic pages of the most searched lines have a title of their own.
  const own = lang === "ar" && line ? LINE_SEARCH_AR[line] : undefined;
  const description = own?.description ?? general;
  const url = `${SITE_ORIGIN}${languagePath(route, lang)}`;
  return {
    title: `${own?.title ?? t(title)} | The Base`,
    description,
    alternates: { canonical: url, languages: pageAlternates(route) },
    openGraph: { title: own?.title ?? t(title), description, url, siteName: "The Base", locale: t.locale.slice(0, 5).replace("-", "_"), images: [line ? `/images/pack-${line}.webp` : "/images/hero/hot.webp"] },
  };
}

function arabicSkuMetadata(route: string, sku: (typeof AR_SKU)[string]): Metadata {
  const url = `${SITE_ORIGIN}${languagePath(route, "ar")}`;
  const image = findSkuPage(route)?.gallery[0].src;
  return {
    title: `${sku.title} | The Base`,
    description: sku.description,
    alternates: { canonical: url, languages: pageAlternates(route) },
    openGraph: { title: sku.title, description: sku.description, url, siteName: "The Base", locale: "ar_AE", images: image ? [image] : [] },
  };
}

function content(t: Translator, lang: TranslatedLanguage, route: string) {
  const line = lineOf(route);
  if (line) return <LinePage product={getProduct(line)!} lang={lang} />;
  switch (route) {
    case "/": return <LanguageHome t={t} />;
    case "/shop": return <LanguageShop t={t} />;
    case "/distributors": return <DistributorsPage lang={lang} />;
    case "/private-labeling": return <PrivateLabelPage lang={lang} />;
    case "/request-samples": return <LanguageSamples t={t} />;
    case "/contacts": return <LanguageContacts t={t} />;
    case "/faq": return <FaqPage lang={lang} />;
    default: return <DeliveryReturnsPage lang={lang} />;
  }
}

/** Everything a language folder exports. src/app/ae/ar, /ru and /ms are one line each. */
export function languageRoute(lang: TranslatedLanguage) {
  const t = translator(lang);
  const read = async (props: RouteProps) => {
    const route = `/${((await props.params).slug ?? []).join("/")}`;
    return TRANSLATED_ROUTES.includes(route) || (lang === "ar" && AR_SKU[route]) ? route : null;
  };
  return {
    generateStaticParams: () => [...TRANSLATED_ROUTES, ...(lang === "ar" ? AR_SKU_ROUTES : [])].map((route) => ({ slug: route.split("/").filter(Boolean) })),
    async generateMetadata(props: RouteProps): Promise<Metadata> {
      const route = await read(props);
      if (!route) return {};
      const sku = lang === "ar" ? AR_SKU[route] : undefined;
      return sku ? arabicSkuMetadata(route, sku) : metadataFor(t, lang, route);
    },
    async Page(props: RouteProps) {
      const route = await read(props);
      if (!route) notFound();
      const arabicSku = lang === "ar" ? AR_SKU[route] : undefined;
      const skuPage = arabicSku ? findSkuPage(route) : undefined;
      if (arabicSku && skuPage) {
        const crumbs = [{ name: t("Home"), path: languagePath("/", lang) }, { name: t(getProduct("chai-latte")!.name), path: languagePath("/chai-latte", lang) }, { name: arabicSku.h1, path: languagePath(route, lang) }];
        return (
          <LanguageShell lang={lang} route={route}>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbList(crumbs) }} />
            <ArabicSkuPage sku={arabicSku} page={skuPage} />
          </LanguageShell>
        );
      }
      const line = lineOf(route);
      const crumbs = [{ name: t("Home"), path: languagePath("/", lang) }, ...(line ? [{ name: t("Products"), path: languagePath("/shop", lang) }] : [])];
      const name = line ? t(getProduct(line)!.name) : t(PAGE_META[route][0]);
      return (
        <LanguageShell lang={lang} route={route}>
          {route !== "/" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbList([...crumbs, { name, path: languagePath(route, lang) }]) }} />}
          {route === "/faq" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqPage(HELP_QUESTIONS.map(({ question, answer }) => ({ q: t(question), a: t(answer) }))) }} />}
          {content(t, lang, route)}
        </LanguageShell>
      );
    },
  };
}
