import type { NextConfig } from "next";
import legacyRouteRedirects from "./src/data/legacy-route-redirects.json";
import publicRoutePaths from "./src/data/public-route-paths.json";
import legacyPostRedirects from "./src/data/legacy-post-redirects.json";
import blogRecipeRedirects from "./src/data/blog-recipe-redirects.json";
import { publicPath } from "./src/lib/site-paths";
import { COUNTRY_REWRITE_PREFIXES, COUNTRY_DOCUMENT_PATH_PATTERN, RETIRED_ROUTE_REDIRECTS } from "./src/lib/country-paths";

const retiredLegacyRedirects = legacyRouteRedirects as ReadonlyArray<{
  source: string;
  destination: string;
}>;

const nextConfig: NextConfig = {
  agentRules: false,
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  turbopack: {
    root: process.cwd(),
  },
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return {
      beforeFiles: COUNTRY_REWRITE_PREFIXES.flatMap((country) => [
        { source: `/${country}`, destination: "/ae" },
        { source: `/${country}/:path(${COUNTRY_DOCUMENT_PATH_PATTERN})`, destination: "/ae/:path" },
      ]),
      afterFiles: [],
      fallback: [],
    };
  },
  async redirects() {
    return [
      ...publicRoutePaths.map((route) => ({ source: route, destination: publicPath(route), statusCode: 301 })),
      ...retiredLegacyRedirects.map(({ source, destination }) => ({
        source,
        destination: publicPath(destination),
        statusCode: 301,
      })),
      // Blog posts and glossary terms left /tpost/<uid>-<slug> for /blog/<slug> and /glossary/<slug>.
      // Recipe articles moved from the blog to /recipes.
      ...blogRecipeRedirects.flatMap(({ source, destination }) => [
        { source, destination: publicPath(destination), statusCode: 301 as const },
        { source: `/ae${source}`, destination: publicPath(destination), statusCode: 301 as const },
      ]),
      ...legacyPostRedirects.flatMap(({ source, destination }) => [
        { source, destination: publicPath(destination), statusCode: 301 as const },
        { source: `/ae${source}`, destination: publicPath(destination), statusCode: 301 as const },
      ]),
      ...RETIRED_ROUTE_REDIRECTS.map(({ source, destination }) => ({ source, destination, statusCode: 301 })),
      { source: "/page65953477.html", destination: publicPath("/"), statusCode: 301 },
      { source: "/page65953593.html", destination: publicPath("/"), statusCode: 301 },
      { source: "/raf-cofeee", destination: publicPath("/raf-coffee"), statusCode: 301 },
      { source: "/raf-cofee", destination: publicPath("/raf-coffee"), statusCode: 301 },
      { source: "/functional-wellness", destination: publicPath("/shop"), statusCode: 301 },
      { source: "/cabinet", destination: publicPath("/"), statusCode: 301 },
      // The shop sells in the UAE only, so order tracking lives at /ae/order/track for every country site.
      { source: "/order/track", destination: "/ae/order/track", statusCode: 302 },
      { source: "/:country((?!ae)[a-z]{2})/order/track", destination: "/ae/order/track", statusCode: 302 },
      // The customer account reads UAE orders and invoices, so it lives at /ae/account for every country site.
      { source: "/account", destination: "/ae/account", statusCode: 302 },
      { source: "/:country((?!ae)[a-z]{2})/account", destination: "/ae/account", statusCode: 302 },

      {
        source: "/tpost/vb9gvbp5m1-the-unmanned-cafe-is-already-here-its-we",
        destination: publicPath("/blog/unmanned-cafs-have-one-weak-link-ingredi"),
        statusCode: 301,
      },
      {
        source: "/tpost/gflfp1fx41-why-matcha-belongs-on-your-menu-the-numb",
        destination: publicPath("/blog/the-numbers-behind-matchas-green-rush"),
        statusCode: 301,
      },
      {
        source: "/tpost/eljzud0n91-karak-and-masala-are-different-builds-on",
        destination: publicPath("/blog/one-sku-two-builds-30-seconds"),
        statusCode: 301,
      },

      { source: "/tpost/je9sca5h71-brix", destination: publicPath("/glossary/brix"), statusCode: 301 },
      { source: "/ae/tpost/je9sca5h71-brix", destination: publicPath("/glossary/brix"), statusCode: 301 },
    ];
  },
};

export default nextConfig;
