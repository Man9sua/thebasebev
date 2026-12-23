import type { Product } from "@/data/products";

export type ProductPageAssets = {
  marketingKit?: string;
  specification?: string;
};

export type ProductPageProps = {
  product: Product;
  headline?: string;
  assets: ProductPageAssets;
  /** Set for a country built as its own site, such as SA. */
  market?: string | null;
};
