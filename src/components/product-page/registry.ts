import type { ComponentType } from "react";
import { AddOnsPage } from "./pages/AddOns";
import { AtHomePage } from "./pages/AtHome";
import { ColourCollectionPage } from "./pages/ColourCollection";
import { ElectrolytePage } from "./pages/Electrolyte";
import { LinePage } from "./pages/LinePage";
import { PureePage } from "./pages/Puree";
import { SaucePage } from "./pages/Sauce";
import { LINE_PAGES } from "@/data/line-pages";
import type { ProductPageAssets, ProductPageProps } from "./types";

export const PRODUCT_PAGES: Record<string, ComponentType<ProductPageProps>> = {
  "add-ons": AddOnsPage,
  "at-home": AtHomePage,
  "colour-collection": ColourCollectionPage,
  "electrolyte": ElectrolytePage,
  "puree": PureePage,
  "sauce": SaucePage,
  // Drink lines share one page. Adding a line there is one entry in src/data/line-pages.ts.
  ...Object.fromEntries(Object.keys(LINE_PAGES).map((slug) => [slug, LinePage])),
};

// Pages that carry their own custom-flavour block, so the shared one below is left out.
export const OWN_FLAVOUR_BLOCK = new Set(Object.keys(LINE_PAGES));

export const PRODUCT_PAGE_ASSETS: Record<string, ProductPageAssets> = {};
