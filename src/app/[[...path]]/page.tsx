import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MarketProvider } from "@/components/site/MarketProvider";
import { isSharedAcrossMarkets, marketPath, pageAlternates } from "@/lib/page-alternates";
import { SELF_RENDERED_MARKETS } from "@/lib/market-contacts";
import { notFound } from "next/navigation";
import { AcademyPage } from "@/components/academy/AcademyPage";
import { AboutPage } from "@/components/about/AboutPage";
import { DeliveryReturnsPage, FaqPage, FirstOrderPage } from "@/components/help/HelpPages";
import { helpFaq, priceFaq, SUPPLIER_FAQ } from "@/components/help/help-faq";
import { CareersSection } from "@/components/about/CareersSection";
import { ABOUT_FAQS } from "@/components/about/about-faqs";
import { SITE_FACTS } from "@/content/site-facts";
import { FlavourHousePage } from "@/components/flavour-house/FlavourHousePage";
import { DistributorFinderPage } from "@/components/distributor-finder/DistributorFinderPage";
import { ComparePage } from "@/components/business/ComparePage";
import { ChainsPage } from "@/components/business/ChainsPage";
import { HorecaPage } from "@/components/business/HorecaPage";
import { SolutionsPage } from "@/components/business/SolutionsPage";
import { PricesPage } from "@/components/business/PricesPage";
import { ExhibitionsPage } from "@/components/exhibitions/ExhibitionsPage";
import { StoryPage } from "@/components/business/StoryPage";
import { SegmentPage } from "@/components/business/SegmentPage";
import { SEGMENTS } from "@/components/business/segments";
import { DownloadsPage } from "@/components/business/DownloadsPage";
import { BaristaGuidePage } from "@/components/barista-guide/BaristaGuidePage";
import { FactoryPage } from "@/components/business/FactoryPage";
import { MasterclassesPage } from "@/components/business/MasterclassesPage";
import { MenuKitsPage } from "@/components/menu-kits/MenuKitsPage";
import { ChainPlannerPage } from "@/components/business/ChainPlannerPage";
import { ChainAuditPage } from "@/components/growth/ChainAuditPage";
import { MenuClubPage } from "@/components/growth/MenuClubPage";
import { CountrySupplyPage } from "@/components/supply/CountrySupplyPage";
import { WorldwideShippingPage } from "@/components/supply/WorldwideShippingPage";
import { COUNTRY_SUPPLY, supplyRoute } from "@/data/country-supply";
import { MenuCheckPage } from "@/components/business/MenuCheckPage";
import { MyMenuPage } from "@/components/business/MyMenuPage";
import { PrivateLabelPage } from "@/components/private-label/PrivateLabelPage";
import { ResourcesPage } from "@/components/resources/ResourcesPage";
import { CertificatesPage, CookiePolicyPage, RequestSamplesPage } from "@/components/site/SupportPages";
import { QuickOrderPage } from "@/components/quick-order/QuickOrderPage";
import { LinksPage } from "@/components/links/LinksPage";
import { ShopPage } from "@/components/shop/ShopPage";
import { ShowroomPage } from "@/components/showroom/ShowroomPage";
import { CUP_EXAMPLE } from "@/lib/cup-example";
import { DistributorsPage } from "@/components/distributors/DistributorsPage";
import { RndPage } from "@/components/rnd/RndPage";
import { ContactPage } from "@/components/contact/ContactPage";
import { HomePage } from "@/components/home/HomePage";
import { LegacyDocument } from "@/components/legacy/LegacyDocument";
import { SkuPage } from "@/components/sku/SkuPage";
import { SkuList } from "@/components/sku/SkuList";
import { LineExtras } from "@/components/sku/LineExtras";
import { RecipeLinePage, RecipePage, RecipesIndexPage } from "@/components/recipes/RecipePages";
import { amountText, findRecipe, findRecipeLine, LABELS, RECIPE_LINES, RECIPES, type Recipe } from "@/lib/recipes";
import { findSkuPage, SKU_PAGES, skuSearchDescription, skuSearchTitle, type SkuPage as SkuPageData } from "@/lib/sku-pages";
import { LegacyPageShell } from "@/components/legacy/LegacyPageShell";
import { BlogArticlePage } from "@/components/resources/BlogArticlePage";
import { BlogPage } from "@/components/resources/BlogPage";
import { GlossaryArticlePage } from "@/components/resources/GlossaryArticlePage";
import { GlossaryPage } from "@/components/resources/GlossaryPage";
import { ToolsPage } from "@/components/resources/ToolsPage";
import { ProductDetails } from "@/components/product/ProductDetails";
import { ProductHero } from "@/components/product/ProductHero";
import { OWN_FLAVOUR_BLOCK, PRODUCT_PAGE_ASSETS, PRODUCT_PAGES } from "@/components/product-page/registry";
import { SiteFooter } from "@/components/site/SiteFooter";
import { PageIntro } from "@/components/site/PageIntro";
import { PageOffers } from "@/components/site/PageOffers";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SitemapPage } from "@/components/sitemap/SitemapPage";
import { ThankYouPage } from "@/components/thanks/ThankYouPage";
import { OldOrderPage } from "@/components/thanks/OldOrderPage";
import { LegalDocumentPage } from "@/components/legal/LegalDocumentPage";
import { ZoomCallBlock } from "@/components/site/ZoomCallBlock";
import { PRIVACY_POLICY, TERMS_AND_CONDITIONS } from "@/components/legal/legal-content";
import { getPageIntro, getPageOffers } from "@/data/page-intros";
import { LINE_KEYWORDS } from "@/data/line-keywords";
import { getProduct } from "@/data/products";
import {
  GLOSSARY_CARDS,
  GLOSSARY_ENTRIES,
  findGlossaryEntryByPath,
  getRelatedGlossaryEntries,
  type GlossaryEntry,
} from "@/data/glossary";
import {
  BLOG_BUSINESS_PAGE,
  BLOG_CARDS,
  BLOG_PAGE_COUNT,
  BLOG_POSTS,
  BLOG_TOPICS,
  blogPageFromPath,
  blogPagePath,
  findBlogPostByPath,
  getRelatedBlogPosts,
  type BlogPost,
} from "@/data/blog";
import { lineSlug } from "@/lib/line-routes";
import { saudiLine, saudiPage } from "@/data/saudi-search";
import { marketContacts } from "@/lib/market-contacts";
import catalogTiles from "@/data/catalog-tiles.json";
import { getLegacyStructuredData, getOrganizationStructuredData } from "@/lib/legacy-structured-data";
import { breadcrumbList, faqPage, productSchema, type Crumb } from "@/lib/structured-data";
import fs from "node:fs";
import path from "node:path";
import { publicPath, publicUrl } from "@/lib/site-paths";
import { getShopPriceRange } from "@/lib/shop-payment";
import {
  getSitePage,
  getStaticSiteParams,
  marketFromParams,
  normalizeSitePath,
  shareImage,
  SITE_ORIGIN,
  withoutLegacyRecords,
} from "@/lib/site-pages";

type RouteProps = {
  params: Promise<{ path?: string[] }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  const routes = [
    ...[...GLOSSARY_ENTRIES, ...BLOG_POSTS].map(({ path }) => path),
    ...Array.from({ length: BLOG_PAGE_COUNT - 1 }, (_, index) => blogPagePath(index + 2)),
    ...SKU_PAGES.map(({ path }) => path),
    "/recipes",
    ...RECIPES.map((recipe) => recipe.path),
    ...RECIPE_LINES.map((line) => line.path),
  ].map((route) => route.replace(/^\//, "").split("/"));

  // Each market with pages of its own is built as a full site. Every other
  // market is rewritten onto the UAE one, so it needs no params here.
  const prefixes = ["ae", ...SELF_RENDERED_MARKETS.map((code) => code.toLowerCase())];

  return prefixes.flatMap((prefix) => [
    ...getStaticSiteParams(prefix),
    ...routes.map((parts) => ({ path: [prefix, ...parts] })),
  ]);
}

function glossaryMetadata(entry: GlossaryEntry): Metadata {
  const title = entry.seo.title || entry.title;
  const description = entry.seo.description || entry.excerpt || undefined;
  const canonical = publicUrl(entry.seo.canonical || `${SITE_ORIGIN}${entry.path}`);

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        "en-AE": canonical,
        "x-default": canonical,
      },
    },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      url: canonical,
      title: entry.seo.openGraphTitle || title,
      description: entry.seo.openGraphDescription || description,
    },
    twitter: {
      card: "summary",
      site: "@thebasebev",
      title,
      description,
    },
    authors: [{ name: "The Base Beverage LLC" }],
  };
}

function blogMetadata(post: BlogPost): Metadata {
  const title = post.seo.title || post.title;
  const description = post.seo.description || post.excerpt || undefined;
  const canonical = publicUrl(post.seo.canonical || `${SITE_ORIGIN}${post.path}`);
  const image = post.cover ? `${SITE_ORIGIN}${post.cover.src}` : "";

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        "en-AE": canonical,
        "x-default": canonical,
      },
    },
    robots: { index: true, follow: true },
    openGraph: {
      type: "website",
      url: canonical,
      title: post.seo.openGraphTitle || title,
      description: post.seo.openGraphDescription || description,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      site: "@thebasebev",
      title,
      description,
      images: image ? [image] : undefined,
    },
    authors: [{ name: "The Base Beverage LLC" }],
  };
}

function blogIndexMetadata(pageNumber: number): Metadata {
  const index = getSitePage("/resources/blog");
  const canonical = `${SITE_ORIGIN}${publicPath(blogPagePath(pageNumber))}`;
  const title = `Blog, page ${pageNumber} | The Base`;
  const description = `Page ${pageNumber}. ${index?.description || "Recipes, menu economics and supply notes for cafés from The Base R&D lab."}`;
  return {
    title,
    description,
    alternates: { canonical, languages: { "en-AE": canonical, "x-default": canonical } },
    robots: { index: true, follow: true },
    openGraph: { type: "website", url: canonical, title, description },
  };
}

function clipText(value: string, max: number) {
  if (value.length <= max) return value;
  const cut = value.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

function simpleMetadata(route: string, title: string, description: string, image?: string): Metadata {
  const canonical = `${SITE_ORIGIN}${publicPath(route)}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical, languages: { "en-AE": canonical, "x-default": canonical } },
    robots: { index: true, follow: true },
    openGraph: { type: "website", url: canonical, title, description, images: image ? [{ url: image }] : undefined },
    twitter: { card: image ? "summary_large_image" : "summary", site: "@thebasebev", title, description, images: image ? [image] : undefined },
  };
}

function recipeMetadata(recipe: Recipe): Metadata {
  const cup = recipe.cup_ml ? `${recipe.cup_ml} ml cup, ` : "";
  const title = clipText(`${recipe.title} Recipe | The Base`, 60);
  const description = clipText(`${recipe.title} recipe for cafés: ${cup}${recipe.prep_time_min} min. ${recipe.intro}`, 155);
  return simpleMetadata(recipe.path, title, description, recipe.hasImage ? `${SITE_ORIGIN}${recipe.image}` : undefined);
}

function recipeSchema(recipe: Recipe) {
  const ingredients = [...recipe.ingredients, ...(recipe.sub_recipe?.ingredients ?? [])]
    .filter((item) => item.name !== "Yield")
    .map((item) => `${amountText(item)} ${item.name}`.trim());
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.intro,
    ...(recipe.hasImage && { image: [`${SITE_ORIGIN}${recipe.image}`] }),
    author: { "@type": "Organization", name: "The Base", url: SITE_ORIGIN },
    datePublished: recipe.published_at,
    dateModified: recipe.updated_at,
    recipeCategory: "Drink",
    recipeCuisine: LABELS.drink_type[recipe.drink_type],
    keywords: [recipe.lineName, LABELS.temperature[recipe.temperature], ...recipe.tags].join(", "),
    recipeYield: "1 drink",
    totalTime: `PT${recipe.prep_time_min}M`,
    recipeIngredient: ingredients,
    recipeInstructions: recipe.steps.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text })),
  }).replace(/</g, "\\u003c");
}

function skuMetadata(page: SkuPageData): Metadata {
  const canonical = `${SITE_ORIGIN}${publicPath(page.path)}`;
  const image = page.gallery[0].src ? `${SITE_ORIGIN}${page.gallery[0].src}` : undefined;
  return {
    title: { absolute: page.title },
    description: page.description,
    alternates: { canonical, languages: { "en-AE": canonical, "x-default": canonical } },
    // Pages with any placeholder (photo, price, nutrition facts) stay out of search until filled.
    robots: { index: page.listable, follow: true },
    openGraph: { type: "website", url: canonical, title: page.title, description: page.description, images: image ? [{ url: image }] : undefined },
    twitter: { card: "summary_large_image", site: "@thebasebev", title: page.title, description: page.description, images: image ? [image] : undefined },
  };
}

async function routeMetadata({ params }: RouteProps): Promise<Metadata> {
  const route = normalizeSitePath((await params).path);
  const skuPage = findSkuPage(route);
  if (skuPage) return skuMetadata(skuPage);
  if (route === "/recipes") return simpleMetadata(route, "Drink Recipes for Cafés | The Base", `${RECIPES.length} café drink recipes with exact doses: hot, iced and blended drinks built on The Base ingredients.`);
  const recipe = findRecipe(route);
  if (recipe) return recipeMetadata(recipe);
  const recipeLine = findRecipeLine(route);
  if (recipeLine) {
    const count = RECIPES.filter((item) => item.line === recipeLine.slug).length;
    return simpleMetadata(route, clipText(`${recipeLine.name} Drink Recipes | The Base`, 60), clipText(`${count} ${recipeLine.name} drink recipes for cafés with exact doses, cup sizes and prep times.`, 155));
  }
  const glossaryEntry = findGlossaryEntryByPath(route);
  if (glossaryEntry) return glossaryMetadata(glossaryEntry);

  const blogPost = findBlogPostByPath(route);
  if (blogPost) return blogMetadata(blogPost);

  const blogPage = blogPageFromPath(route);
  if (blogPage && blogPage > 1) return blogIndexMetadata(blogPage);

  const page = getSitePage(route);
  if (!page) return {};

  const robots = page.robots.toLowerCase();
  const canonical = page.canonical || `${SITE_ORIGIN}${publicPath(route)}`;
  const title = page.title || "THE BASE";
  const description = page.description || undefined;

  return {
    title,
    description,
    alternates: {
      canonical,
      languages: {
        "en-AE": canonical,
        "x-default": canonical,
      },
    },
    robots: {
      index: page.indexable && !robots.includes("noindex"),
      follow: !robots.includes("nofollow"),
    },
    openGraph: {
      type: "website",
      url: publicUrl(page.openGraph.url) || canonical,
      title: page.openGraph.title || title,
      description: page.openGraph.description || description,
      images: page.openGraph.image ? [{ url: page.openGraph.image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      site: "@thebasebev",
      title,
      description,
      images: page.openGraph.image ? [page.openGraph.image] : undefined,
    },
    authors: [{ name: "The Base Beverage LLC" }],
    other: {
      "geo.region": "AE-DU",
      "geo.placename": "Dubai, United Arab Emirates",
      "business:contact_data:locality": "Dubai",
      "business:contact_data:country_name": "United Arab Emirates",
      "business:contact_data:phone_number": SITE_FACTS.phones.sales.e164,
    },
  };
}

const ZOOM_CALL_RECORD = "rec2503542591";

const CRUMB_NAMES: Record<string, string> = {
  "/shop": "Shop",
  "/about-us": "About Us",
  "/contacts": "Contacts",
  "/quick-order": "Quick order",
  "/links": "Links",
  "/first-order": "Your first order",
  "/delivery-returns": "Delivery and returns",
  "/showroom": "Showroom",
  "/for-chains": "For chains",
  ...Object.fromEntries(SEGMENTS.map((segment) => [segment.route, segment.crumb])),
  "/factory": "Factory",
  "/horeca": "HoReCa",
  "/solutions": "Solutions",
  "/our-story": "Our story",
  "/my-menu": "Recipe cards",
  "/menu-check": "Menu check",
  "/chain-calculator": "Chain calculator",
  "/chain-audit": "Cost audit for chains",
  "/exhibitions": "Trade shows",
  "/menu-club": "Menu of the month",
  "/worldwide-shipping": "Worldwide shipping",
  ...Object.fromEntries(COUNTRY_SUPPLY.map((country) => [supplyRoute(country.slug), `Supply in ${country.name}`])),
  "/base-vs-syrup-vs-scratch": "Base, syrup or scratch",
  "/academy": "Academy",
  "/masterclasses": "Masterclasses",
  "/menu-kits": "Recipe kits",
  "/downloads": "Catalogue and specifications",
  "/barista-guide": "Barista guide",
  "/prices": "Price list",
  "/distributors": "Distributors",
  "/rnd": "R&D",
  "/private-labeling": "Private Labeling",
  "/resources": "Resources",
  "/resources/blog": "Blog",
  "/resources/glossary": "Glossary",
  "/resources/tools": "Tools",
  "/sitemap": "Sitemap",
  "/privacy": "Privacy Policy",
  "/terms": "Terms & Conditions",
  "/knowledge-recipes": "Recipe Base",
};

const HOME: Crumb = { name: "Home", path: "/" };

function crumbName(route: string) {
  return CRUMB_NAMES[route] ?? getSitePage(route)?.title.split(" | ")[0] ?? route;
}

function breadcrumbsFor(route: string): Crumb[] | null {
  if (route === "/") return null;

  if (route === "/recipes") return [HOME, { name: "Recipes", path: "/recipes" }];
  const recipeCrumb = findRecipe(route);
  if (recipeCrumb) {
    return [HOME, { name: "Recipes", path: "/recipes" }, { name: recipeCrumb.lineName, path: `/recipes/line/${recipeCrumb.line}` }, { name: recipeCrumb.title, path: route }];
  }
  const lineCrumb = findRecipeLine(route);
  if (lineCrumb) return [HOME, { name: "Recipes", path: "/recipes" }, { name: lineCrumb.name, path: route }];

  const skuPage = findSkuPage(route);
  if (skuPage) {
    return [
      HOME,
      { name: "Products", path: "/shop" },
      { name: skuPage.content.lineName, path: skuPage.content.lineRoute },
      { name: skuPage.content.name, path: route },
    ];
  }

  const post = findBlogPostByPath(route);
  if (post) return [HOME, { name: crumbName("/resources/blog"), path: "/resources/blog" }, { name: post.title, path: route }];
  const blogPage = blogPageFromPath(route);
  if (blogPage && blogPage > 1) {
    return [HOME, { name: crumbName("/resources/blog"), path: "/resources/blog" }, { name: `Page ${blogPage}`, path: route }];
  }

  const entry = findGlossaryEntryByPath(route);
  if (entry) {
    const index = findGlossaryEntryByPath(route) ? "/resources/glossary" : "/resources/blog";
    return [
      HOME,
      { name: crumbName("/resources"), path: "/resources" },
      { name: crumbName(index), path: index },
      { name: entry.title, path: route },
    ];
  }

  const product = getProduct(lineSlug(route));
  if (product) {
    return [HOME, { name: crumbName("/shop"), path: "/shop" }, { name: product.name, path: route }];
  }

  if (!getSitePage(route)) return null;
  const parent = route.startsWith("/resources/") ? [{ name: crumbName("/resources"), path: "/resources" }] : [];
  return [HOME, ...parent, { name: crumbName(route), path: route }];
}

const helpFaqSchema = (market: string | null) => faqPage([...priceFaq(market).items, ...SUPPLIER_FAQ.flatMap((group) => group.items), ...helpFaq(market).flatMap((group) => group.items)].map(({ question, answer }) => ({ q: question, a: answer })));
const ABOUT_FAQ_SCHEMA = faqPage(ABOUT_FAQS.map(({ question, answer }) => ({ q: question, a: answer })));

function productStructuredData(route: string, priced = true) {
  const skuPage = findSkuPage(route);
  if (skuPage) {
    return productSchema({
      name: skuPage.content.name,
      description: skuPage.description,
      path: skuPage.path,
      image: skuPage.gallery[0].src ?? undefined,
      sku: skuPage.content.sku ?? undefined,
      gtin: skuPage.content.gtin ?? undefined,
      price: !priced || skuPage.unitAmount === null ? null : { min: skuPage.unitAmount, max: skuPage.unitAmount },
    });
  }
  const product = getProduct(lineSlug(route));
  if (!product || !PRODUCT_PAGES[product.slug]) return null;
  const tile = (catalogTiles as Record<string, { image?: string; source?: string }>)[product.slug];
  const image = tile?.source === "illustration" ? product.image : tile?.image ?? product.image;
  // The name people search for ("Hot Chocolate Powder"), not the short name of the line ("Chocolate").
  const keyword = LINE_KEYWORDS[product.slug];
  return productSchema({
    name: keyword ? keyword.replace(/(^|[\s-])([a-zé])/g, (_, gap: string, letter: string) => `${gap}${letter.toUpperCase()}`).replace(/ And /g, " and ") : product.name,
    description: getSitePage(route)?.description || product.description,
    path: product.route,
    image: image && fs.existsSync(path.join(process.cwd(), "public", image)) ? image : undefined,
    sku: product.slug,
    price: priced ? getShopPriceRange(product.slug) : null,
  });
}

/** A country built as its own site hands its code down. The UAE document also serves the other countries, so there it is null. */
function ownMarketOf(parts?: string[]) {
  const market = marketFromParams(parts);
  return SELF_RENDERED_MARKETS.includes(market) ? market : null;
}

export default async function SiteRoute({ params }: RouteProps) {
  const parts = (await params).path;
  const route = normalizeSitePath(parts);
  // Only a market built as its own site hands its code down. The UAE document
  // is also served under the other markets' URLs, so there the components read
  // the address bar instead.
  const ownMarket = ownMarketOf(parts);
  const crumbs = breadcrumbsFor(route);
  // A page the country shows as a copy keeps the UAE addresses in its data, as its canonical does.
  const localSite = ownMarket && !isSharedAcrossMarkets(route) ? `${SITE_ORIGIN}/${ownMarket.toLowerCase()}` : null;
  const local = (json: string) => (localSite ? json.replaceAll(`${SITE_ORIGIN}/ae`, localSite) : json);
  const product = productStructuredData(route, !ownMarket);
  const recipeData = findRecipe(route);
  const needsOrganization = getSitePage(route)?.native || getProduct(lineSlug(route)) || findSkuPage(route) || recipeData || route === "/recipes" || findRecipeLine(route) || findBlogPostByPath(route) || findGlossaryEntryByPath(route) || blogPageFromPath(route);

  return (
    <>
      {needsOrganization && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: getOrganizationStructuredData() }} />}
      {crumbs && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: local(breadcrumbList(crumbs)) }} />
      )}
      {product && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: local(product) }} />}
      {recipeData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: recipeSchema(recipeData) }} />}
      <MarketProvider value={ownMarket}>
        <RouteBody params={params} />
      </MarketProvider>
    </>
  );
}

// Pages with a component of their own. A new page is one line here and one in NATIVE_ROUTES.
// Three pop-up forms of the old site. Its script opened them; without it they lay open at the end of the page.
const POPUP_RECORDS = ["rec1855213141", "rec1855223381", "rec1855232921"];

/** market: the country built as its own site, null on the UAE document. Only a page that reads differently there takes it. */
type OwnPage = { body: (market: string | null) => ReactNode; schema?: (file: string, market: string | null) => readonly string[] };
const OWN_PAGES: Readonly<Record<string, OwnPage>> = {
  "/private-labeling": { body: () => <PrivateLabelPage />, schema: (file) => getLegacyStructuredData(file) },
  "/resources": { body: () => <ResourcesPage />, schema: (file) => getLegacyStructuredData(file) },
  // The visible FAQ replaced the Tilda one, so its markup comes from ABOUT_FAQS too.
  "/about-us": { body: (market) => <AboutPage market={market} />, schema: (file) => [...getLegacyStructuredData(file, { omitFaq: true }), ABOUT_FAQ_SCHEMA] },
  "/faq": { body: (market) => <FaqPage market={market} />, schema: (_file, market) => [helpFaqSchema(market)] },
  "/find-your-distributor": { body: () => <DistributorFinderPage /> },
  "/thank-you-order": { body: () => <OldOrderPage /> },
  "/careers": { body: () => <main id="main"><CareersSection standalone /></main> },
  "/flavour-house": { body: () => <FlavourHousePage /> },
  "/quick-order": { body: () => <QuickOrderPage /> },
  "/links": { body: () => <LinksPage /> },
  "/first-order": { body: () => <FirstOrderPage /> },
  "/showroom": { body: (market) => <main id="main"><ShowroomPage cupPrice={market ? null : CUP_EXAMPLE.perCup} /></main> },
  "/for-chains": { body: (market) => <ChainsPage market={market} /> },
  ...Object.fromEntries(SEGMENTS.map((segment) => [segment.route, { body: (market: string | null) => <SegmentPage segment={segment} market={market} /> }])),
  "/base-vs-syrup-vs-scratch": { body: (market) => <ComparePage market={market} /> },
  "/factory": { body: () => <FactoryPage /> },
  "/horeca": { body: () => <HorecaPage /> },
  "/solutions": { body: (market) => <SolutionsPage market={market} /> },
  "/our-story": { body: () => <StoryPage /> },
  "/academy": { body: () => <AcademyPage /> },
  "/masterclasses": { body: () => <MasterclassesPage /> },
  "/menu-kits": { body: () => <MenuKitsPage /> },
  "/my-menu": { body: () => <MyMenuPage /> },
  "/menu-check": { body: () => <MenuCheckPage /> },
  "/chain-calculator": { body: () => <ChainPlannerPage /> },
  "/chain-audit": { body: () => <ChainAuditPage /> },
  "/exhibitions": { body: () => <ExhibitionsPage /> },
  "/menu-club": { body: () => <MenuClubPage /> },
  "/worldwide-shipping": { body: () => <WorldwideShippingPage /> },
  ...Object.fromEntries(COUNTRY_SUPPLY.map((country) => [supplyRoute(country.slug), { body: () => <CountrySupplyPage country={country} /> }])),
  "/downloads": { body: () => <DownloadsPage /> },
  "/barista-guide": { body: () => <BaristaGuidePage /> },
  "/prices": { body: (market) => <PricesPage market={market} /> },
  "/request-samples": { body: (market) => <RequestSamplesPage market={market} /> },
  "/certificates": { body: () => <CertificatesPage /> },
  "/delivery-returns": { body: () => <DeliveryReturnsPage /> },
  "/cookie-policy": { body: () => <CookiePolicyPage /> },
};

/** Header, footer and structured data around a page. */
function Shell({ schema = [], children }: { schema?: readonly string[]; children: ReactNode }) {
  return (
    <div className="tbb">
      {schema.map((block, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: block }} />)}
      <SiteHeader />
      {children}
      <SiteFooter />
    </div>
  );
}

async function RouteBody({ params }: RouteProps) {
  const route = normalizeSitePath((await params).path);
  if (route === "/recipes") return <Shell><RecipesIndexPage /></Shell>;
  const recipePage = findRecipe(route);
  if (recipePage) return <Shell><RecipePage recipe={recipePage} /></Shell>;
  const recipeLinePage = findRecipeLine(route);
  if (recipeLinePage) return <Shell><RecipeLinePage line={recipeLinePage} /></Shell>;

  const skuPage = findSkuPage(route);
  if (skuPage) {
    return (
      <div className="tbb">
        <SiteHeader productPage />
        <SkuPage page={skuPage} packs={[{ label: skuPage.content.pack, href: skuPage.path, current: true }]} market={ownMarketOf((await params).path)} />
        <SiteFooter />
      </div>
    );
  }

  const glossaryEntry = findGlossaryEntryByPath(route);

  if (glossaryEntry) {
    return (
      <Shell>
        <GlossaryArticlePage
          entry={glossaryEntry}
          relatedEntries={getRelatedGlossaryEntries(glossaryEntry)}
        />
      </Shell>
    );
  }

  const blogPost = findBlogPostByPath(route);
  if (blogPost) {
    return (
      <Shell>
        <BlogArticlePage post={blogPost} relatedPosts={getRelatedBlogPosts(blogPost)} />
      </Shell>
    );
  }

  const blogPage = blogPageFromPath(route);
  if (blogPage && blogPage > 1) {
    return (
      <Shell>
        <BlogPage key={blogPage} page={blogPage} businessPage={BLOG_BUSINESS_PAGE} posts={BLOG_CARDS} topics={BLOG_TOPICS} />
      </Shell>
    );
  }

  const page = getSitePage(route);
  if (!page) notFound();

  if (route === "/") return <HomePage market={ownMarketOf((await params).path)} />;

  const ownPage = OWN_PAGES[route];
  if (ownPage) return <Shell schema={ownPage.schema?.(page.file, ownMarketOf((await params).path))}>{ownPage.body(ownMarketOf((await params).path))}</Shell>;

  if (!page.usesSharedShell) return <LegacyDocument page={page} />;

  if (
    route === "/shop" ||
    route === "/contacts" ||
    route === "/rnd" ||
    route === "/distributors"
  ) {
    const structuredData = getLegacyStructuredData(page.file);
    const overHero = route === "/rnd";
    return (
      <div className="tbb">
        {structuredData.map((block, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: block }}
          />
        ))}
        <SiteHeader
          overHero={overHero}
          noHeroScrim={overHero}
          darkHero={route === "/rnd"}
        />
        {route === "/shop" ? (
          <ShopPage />
        ) : route === "/rnd" ? (
          <RndPage />
        ) : route === "/distributors" ? (
          <DistributorsPage />
        ) : (
          <ContactPage />
        )}
        <SiteFooter />
      </div>
    );
  }

  if (route === "/thank-you-form") {
    return (
      <Shell schema={getLegacyStructuredData(page.file)}>
        <ThankYouPage market={ownMarketOf((await params).path)} />
      </Shell>
    );
  }

  if (route === "/resources/tools") {
    return <Shell><ToolsPage /></Shell>;
  }

  if (route === "/resources/glossary" || route === "/resources/blog") {
    return (
      <Shell schema={getLegacyStructuredData(page.file)}>
        {route === "/resources/blog" ? <BlogPage businessPage={BLOG_BUSINESS_PAGE} posts={BLOG_CARDS} topics={BLOG_TOPICS} /> : <GlossaryPage entries={GLOSSARY_CARDS} />}
      </Shell>
    );
  }

  if (route === "/sitemap") {
    return (
      <Shell schema={getLegacyStructuredData(page.file)}>
        <SitemapPage />
      </Shell>
    );
  }

  if (route === "/privacy" || route === "/terms") {
    return <Shell><LegalDocumentPage content={route === "/privacy" ? PRIVACY_POLICY : TERMS_AND_CONDITIONS} /></Shell>;
  }

  const product = getProduct(lineSlug(route));

  const intro = getPageIntro(route);
  const offers = getPageOffers(route);

  const RedesignedProduct = product ? PRODUCT_PAGES[product.slug] : undefined;

  const zoomCall = !page.native && page.bodyHtml.includes(`id="${ZOOM_CALL_RECORD}"`);
  const shellPage = page.native ? page : withoutLegacyRecords(page, zoomCall ? [ZOOM_CALL_RECORD, ...POPUP_RECORDS] : POPUP_RECORDS);

  return (
    <div className="tbb">
      <SiteHeader overHero={route === "/private-labeling"} productPage={Boolean(product)} />
      {intro && <PageIntro intro={intro} />}
      {offers && <PageOffers offers={offers} />}
      {RedesignedProduct && product ? (
        <RedesignedProduct
          product={product}
          assets={PRODUCT_PAGE_ASSETS[product.slug] ?? {}}
          market={ownMarketOf((await params).path)}
        />
      ) : (
        product && (
          <>
            <ProductHero product={product} />
            <ProductDetails product={product} />
          </>
        )
      )}
      {product && (RedesignedProduct ? <LineExtras line={product.slug} name={product.name} customFlavour={!OWN_FLAVOUR_BLOCK.has(product.slug)} /> : <SkuList line={product.slug} name={product.name} />)}
      {!page.native && <LegacyPageShell page={shellPage} opensPage={!intro && !product} />}
      {zoomCall && <ZoomCallBlock />}
      <SiteFooter />
    </div>
  );
}

/**
 * Canonical and hreflang for the market this page belongs to.
 *
 * A market built as its own site points its canonical at itself. Pointing it
 * at /ae, which is what every market page did until now, tells search engines
 * that the Riyadh page is a copy of the Dubai one and that only the Dubai one
 * should be indexed: the market's own contacts never reach a result page.
 *
 * The alternates then tie the versions together, so a search in Saudi Arabia
 * is offered the Saudi page and a search anywhere else is offered the UAE one.
 */
/** The path of a route inside a market: /sa/contacts, /sa for the home page. */

/** A page shared in a messenger always shows a picture: its own, or the one shareImage() finds for it. */
function withShareImage(route: string, metadata: Metadata): Metadata {
  const has = (images: unknown) => (Array.isArray(images) ? images.length > 0 : Boolean(images));
  if (!metadata.openGraph || has(metadata.openGraph.images)) return metadata;
  const image = shareImage(route);
  return {
    ...metadata,
    openGraph: { ...metadata.openGraph, images: [{ url: image }] },
    twitter: { ...metadata.twitter, card: "summary_large_image", images: [image] },
  };
}

export async function generateMetadata(props: RouteProps): Promise<Metadata> {
  const parts = (await props.params).path;
  const found = await routeMetadata(props);
  if (!found.title && !found.description) return found;

  const route = normalizeSitePath(parts);
  const metadata = withShareImage(route, found);
  const market = ownMarketOf(parts);
  const languages = pageAlternates(route);
  // A copy of a UAE article keeps the UAE address as its canonical: one page in search, not two.
  if (!market || isSharedAcrossMarkets(route)) return { ...metadata, alternates: { ...metadata.alternates, languages } };

  const canonical = `${SITE_ORIGIN}${marketPath(market, route)}`;
  const saudi = saudiLine(market, lineSlug(route)) ?? saudiPage(market, route);
  const contacts = marketContacts(market);
  // Titles of the product pages say UAE. In Saudi Arabia people type KSA.
  const own = typeof metadata.title === "string" ? metadata.title : (metadata.title as { absolute?: string } | undefined)?.absolute ?? "";
  const sku = findSkuPage(route);
  const title = saudi?.title ?? (sku ? skuSearchTitle(sku.content, "KSA") : own);
  const description = saudi?.description ?? (sku ? skuSearchDescription(sku.content, "KSA") : metadata.description ?? "");
  return {
    ...metadata,
    title: { absolute: title },
    description,
    alternates: { ...metadata.alternates, canonical, languages },
    openGraph: { ...metadata.openGraph, url: canonical, title, description },
    twitter: { ...metadata.twitter, title, description },
    other: {
      "geo.region": "SA-01",
      "geo.placename": "Riyadh, Saudi Arabia",
      "business:contact_data:locality": "Riyadh",
      "business:contact_data:country_name": "Saudi Arabia",
      "business:contact_data:phone_number": contacts.phone.e164,
    },
  };
}
