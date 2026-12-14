import type { ComponentProps } from "react";
import { getProduct } from "@/data/products";
import { SkuGrid } from "@/components/sku/SkuList";
import { ProductShopHero } from "./ProductShopHero";

// Line hero followed straight away by every flavour with pack, price and Add.
export function HeroWithFlavours(props: ComponentProps<typeof ProductShopHero>) {
  const name = getProduct(props.slug)?.name ?? props.slug;
  return (
    <>
      <ProductShopHero {...props} />
      <SkuGrid line={props.slug} name={name} />
    </>
  );
}
