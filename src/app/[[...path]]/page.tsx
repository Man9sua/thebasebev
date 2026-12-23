import type { Metadata } from "next";
import { MarketProvider } from "@/components/site/MarketProvider";
import { marketPath, pageAlternates } from "@/lib/page-alternates";
import { SELF_RENDERED_MARKETS } from "@/lib/market-contacts";
import { notFound } from "next/navigation";
import { AboutPage } from "@/components/about/AboutPage";
import { DeliveryReturnsPage, FaqPage } from "@/components/help/HelpPages";
import { HELP_QUESTIONS, PRICE_FAQ } from "@/components/help/help-faq";
import { CareersSection } from "@/components/about/CareersSection";
import { ABOUT_FAQS } from "@/components/about/about-faqs";
import { DistributorFinderPage } from "@/components/distributor-finder/DistributorFinderPage";
import { ComparePage } from "@/components/business/ComparePage";
import { ChainsPage } from "@/components/business/ChainsPage";
import { DownloadsPage } from "@/components/business/DownloadsPage";
import { FactoryPage } from "@/components/business/FactoryPage";
import { MasterclassesPage } from "@/components/business/MasterclassesPage";
import { PrivateLabelPage } from "@/components/private-label/PrivateLabelPage";
import { ResourcesPage } from "@/components/resources/ResourcesPage";
import { CertificatesPage, CookiePolicyPage, RequestSamplesPage } from "@/components/site/SupportPages";
import { QuickOrderPage } from "@/components/quick-order/QuickOrderPage";
import { ShopPage } from "@/components/shop/ShopPage";
import { ShowroomPage } from "@/components/showroom/ShowroomPage";
import { FlavourHousePage } from "@/components/flavour-house/FlavourHousePage";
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
import { findSkuPage, SKU_PAGES, type SkuPage as SkuPageData } from "@/lib/sku-pages";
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
import { LegalDocumentPage } from "@/components/legal/LegalDocumentPage";
import { ZoomCallBlock } from "@/components/site/ZoomCallBlock";
import { PRIVACY_POLICY, TERMS_AND_CONDITIONS } from "@/components/legal/legal-content";
import { getPageIntro, getPageOffers } from "@/data/page-intros";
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
  SITE_ORIGIN,
  withoutLegacyRecords,
} from "@/lib/site-pages";
import { SITE_FACTS } from "@/content/site-facts";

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
  const description = index?.description || "Recipes, menu economics and supply notes for cafés from The Base R&D lab.";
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
  "/delivery-returns": "Delivery and returns",
  "/showroom": "Showroom",
  "/for-chains": "For chains",
  "/factory": "Factory",
  "/base-vs-syrup-vs-scratch": "Base, syrup or scratch",
  "/masterclasses": "Masterclasses",
  "/downloads": "Catalogue and specifications",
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

  const product = getProduct(route.slice(1));
  if (product) {
    return [HOME, { name: crumbName("/shop"), path: "/shop" }, { name: product.name, path: route }];
  }

  if (!getSitePage(route)) return null;
  const parent = route.startsWith("/resources/") ? [{ name: crumbName("/resources"), path: "/resources" }] : [];
  return [HOME, ...parent, { name: crumbName(route), path: route }];
}

const HELP_FAQ_SCHEMA = faqPage([...PRICE_FAQ.items, ...HELP_QUESTIONS].map(({ question, answer }) => ({ q: question, a: answer })));
const ABOUT_FAQ_SCHEMA = faqPage(ABOUT_FAQS.map(({ question, answer }) => ({ q: question, a: answer })));

function productStructuredData(route: string) {
  const skuPage = findSkuPage(route);
  if (skuPage) {
    return productSchema({
      name: skuPage.content.name,
      description: skuPage.description,
      path: skuPage.path,
      image: skuPage.gallery[0].src ?? undefined,
      sku: skuPage.content.sku ?? undefined,
      gtin: skuPage.content.gtin ?? undefined,
      price: skuPage.unitAmount === null ? null : { min: skuPage.unitAmount, max: skuPage.unitAmount },
    });
  }
  const product = getProduct(route.slice(1));
  if (!product || !PRODUCT_PAGES[product.slug]) return null;
  const tile = (catalogTiles as Record<string, { image?: string; source?: string }>)[product.slug];
  const image = tile?.source === "illustration" ? product.image : tile?.image ?? product.image;
  return productSchema({
    name: product.name,
    description: getSitePage(route)?.description || product.description,
    path: product.route,
    image: image && fs.existsSync(path.join(process.cwd(), "public", image)) ? image : undefined,
    sku: product.slug,
    price: getShopPriceRange(product.slug),
  });
}

export default async function SiteRoute({ params }: RouteProps) {
  const parts = (await params).path;
  const route = normalizeSitePath(parts);
  // Only a market built as its own site hands its code down. The UAE document
  // is also served under the other markets' URLs, so there the components read
  // the address bar instead.
  const market = marketFromParams(parts);
  const ownMarket = SELF_RENDERED_MARKETS.includes(market) ? market : null;
  const crumbs = breadcrumbsFor(route);
  const product = productStructuredData(route);
  const recipeData = findRecipe(route);
  const needsOrganization = getSitePage(route)?.native || findSkuPage(route) || recipeData || route === "/recipes" || findRecipeLine(route) || findBlogPostByPath(route) || findGlossaryEntryByPath(route) || blogPageFromPath(route);

  return (
    <>
      {needsOrganization && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: getOrganizationStructuredData() }} />}
      {crumbs && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbList(crumbs) }} />
      )}
      {product && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: product }} />}
      {recipeData && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: recipeSchema(recipeData) }} />}
      <MarketProvider value={ownMarket}>
        <RouteBody params={params} />
      </MarketProvider>
    </>
  );
}

async function RouteBody({ params }: RouteProps) {
  const route = normalizeSitePath((await params).path);
  if (route === "/recipes") return <div className="tbb"><SiteHeader /><RecipesIndexPage /><SiteFooter /></div>;
  const recipePage = findRecipe(route);
  if (recipePage) return <div className="tbb"><SiteHeader /><RecipePage recipe={recipePage} /><SiteFooter /></div>;
  const recipeLinePage = findRecipeLine(route);
  if (recipeLinePage) return <div className="tbb"><SiteHeader /><RecipeLinePage line={recipeLinePage} /><SiteFooter /></div>;

  const skuPage = findSkuPage(route);
  if (skuPage) {
    return (
      <div className="tbb">
        <SiteHeader productPage />
        <SkuPage page={skuPage} packs={[{ label: skuPage.content.pack, href: skuPage.path, current: true }]} />
        <SiteFooter />
      </div>
    );
  }

  const glossaryEntry = findGlossaryEntryByPath(route);

  if (glossaryEntry) {
    return (
      <div className="tbb">
        <SiteHeader />
        <GlossaryArticlePage
          entry={glossaryEntry}
          relatedEntries={getRelatedGlossaryEntries(glossaryEntry)}
        />
        <SiteFooter />
      </div>
    );
  }

  const blogPost = findBlogPostByPath(route);
  if (blogPost) {
    return (
      <div className="tbb">
        <SiteHeader />
        <BlogArticlePage post={blogPost} relatedPosts={getRelatedBlogPosts(blogPost)} />
        <SiteFooter />
      </div>
    );
  }

  const blogPage = blogPageFromPath(route);
  if (blogPage && blogPage > 1) {
    return (
      <div className="tbb">
        <SiteHeader />
        <BlogPage key={blogPage} page={blogPage} businessPage={BLOG_BUSINESS_PAGE} posts={BLOG_CARDS} topics={BLOG_TOPICS} />
        <SiteFooter />
      </div>
    );
  }

  const page = getSitePage(route);
  if (!page) notFound();

  if (route === "/") return <HomePage />;

  if (route === "/private-labeling" || route === "/resources") {
    const structuredData = getLegacyStructuredData(page.file);
    return <div className="tbb">
      {structuredData.map((block, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: block }} />)}
      <SiteHeader />
      {route === "/private-labeling" ? <PrivateLabelPage /> : <ResourcesPage />}
      <SiteFooter />
    </div>;
  }

  const supportPage = route === "/find-your-distributor" ? <DistributorFinderPage />
    : route === "/careers" ? <main id="main"><CareersSection standalone /></main>
    : route === "/quick-order" ? <QuickOrderPage />
    : route === "/flavour-house" ? <FlavourHousePage />
    : route === "/showroom" ? <main id="main"><ShowroomPage cupPrice={CUP_EXAMPLE.perCup} /></main>
    : route === "/for-chains" ? <ChainsPage />
    : route === "/base-vs-syrup-vs-scratch" ? <ComparePage />
    : route === "/factory" ? <FactoryPage />
    : route === "/masterclasses" ? <MasterclassesPage />
    : route === "/downloads" ? <DownloadsPage />
    : route === "/request-samples" ? <RequestSamplesPage />
    : route === "/certificates" ? <CertificatesPage />
    : route === "/faq" ? <FaqPage />
    : route === "/delivery-returns" ? <DeliveryReturnsPage />
    : route === "/cookie-policy" ? <CookiePolicyPage /> : null;
  if (supportPage) return <div className="tbb">
    {route === "/faq" && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: HELP_FAQ_SCHEMA }} />}
    <SiteHeader />{supportPage}<SiteFooter />
  </div>;

  if (route === "/about-us") {
    // The visible FAQ replaced the Tilda one, so its markup comes from ABOUT_FAQS too.
    const structuredData = [...getLegacyStructuredData(page.file, { omitFaq: true }), ABOUT_FAQ_SCHEMA];
    return (
      <div className="tbb">
        {structuredData.map((block, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: block }}
          />
        ))}
        <SiteHeader />
        <AboutPage />
        <SiteFooter />
      </div>
    );
  }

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
    const structuredData = getLegacyStructuredData(page.file);
    return (
      <div className="tbb">
        {structuredData.map((block, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: block }}
          />
        ))}
        <SiteHeader />
        <ThankYouPage />
        <SiteFooter />
      </div>
    );
  }

  if (route === "/resources/tools") {
    const runtimePage = withoutLegacyRecords(page, ["rec2429369331", "rec2430603261", ZOOM_CALL_RECORD]);
    return (
      <div className="tbb">
        <SiteHeader />
        <ToolsPage />
        <LegacyPageShell page={runtimePage} runtimeOnly />
        <ZoomCallBlock />
        <SiteFooter />
      </div>
    );
  }

  if (route === "/resources/glossary" || route === "/resources/blog") {
    const structuredData = getLegacyStructuredData(page.file);
    return (
      <div className="tbb">
        {structuredData.map((block, index) => (
          <script
            key={index}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: block }}
          />
        ))}
        <SiteHeader />
        {route === "/resources/blog" ? <BlogPage businessPage={BLOG_BUSINESS_PAGE} posts={BLOG_CARDS} topics={BLOG_TOPICS} /> : <GlossaryPage entries={GLOSSARY_CARDS} />}
        <SiteFooter />
      </div>
    );
  }

  if (route === "/sitemap") {
    return (
      <div className="tbb">
        {getLegacyStructuredData(page.file).map((json, index) => (
          <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
        ))}
        <SiteHeader />
        <SitemapPage />
        <SiteFooter />
      </div>
    );
  }

  if (route === "/privacy" || route === "/terms") {
    const legalRecord = route === "/privacy" ? "rec2430715951" : "rec2546753201";
    const runtimePage = withoutLegacyRecords(page, [legalRecord, ZOOM_CALL_RECORD]);
    return (
      <div className="tbb">
        <SiteHeader />
        <LegalDocumentPage content={route === "/privacy" ? PRIVACY_POLICY : TERMS_AND_CONDITIONS} />
        <LegacyPageShell page={runtimePage} runtimeOnly />
        <SiteFooter />
      </div>
    );
  }

  const product = getProduct(route.slice(1));

  const intro = getPageIntro(route);
  const offers = getPageOffers(route);

  const RedesignedProduct = product ? PRODUCT_PAGES[product.slug] : undefined;

  const zoomCall = !page.native && page.bodyHtml.includes(`id="${ZOOM_CALL_RECORD}"`);
  const shellPage = zoomCall ? withoutLegacyRecords(page, [ZOOM_CALL_RECORD]) : page;

  return (
    <div className="tbb">
      <SiteHeader overHero={route === "/private-labeling"} productPage={Boolean(product)} />
      {intro && <PageIntro intro={intro} />}
      {offers && <PageOffers offers={offers} />}
      {RedesignedProduct && product ? (
        <RedesignedProduct
          product={product}
          assets={PRODUCT_PAGE_ASSETS[product.slug] ?? {}}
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

export async function generateMetadata(props: RouteProps): Promise<Metadata> {
  const parts = (await props.params).path;
  const metadata = await routeMetadata(props);
  if (!metadata.title && !metadata.description) return metadata;

  const route = normalizeSitePath(parts);
  const market = marketFromParams(parts);
  const owns = SELF_RENDERED_MARKETS.includes(market);

  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      canonical: owns
        ? `${SITE_ORIGIN}${marketPath(market, route)}`
        : metadata.alternates?.canonical,
      languages: pageAlternates(route),
    },
  };
}
