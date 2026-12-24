import { ProductPackshot } from "@/components/product/ProductPackshot";
import type { ShopProduct } from "@/data/shop";
import { skuFront } from "@/lib/sku-front";
import styles from "./ShopPackImage.module.css";

export function ShopPackImage({
  product,
  flavor,
  sizes,
  eager = false,
  thumb = false,
  alt = "",
}: {
  product: Pick<ShopProduct, "slug">;
  flavor?: string;
  sizes: string;
  eager?: boolean;
  thumb?: boolean;
  alt?: string;
}) {
  const className = product.slug === "electrolyte" ? styles.fullPhoto : styles.image;
  const front = skuFront(product.slug, flavor);
  // eslint-disable-next-line @next/next/no-img-element -- 400 px pack front, pre-sized
  if (front) return <img src={front} srcSet={thumb ? undefined : `${front} 400w, ${front.replace("-400", "")} 1200w`} sizes={thumb ? undefined : sizes} alt={alt} width={400} height={400} className={styles.front} loading={eager && !thumb ? "eager" : "lazy"} decoding="async" draggable={false} />;
  // A garnish flavour with no photo must not borrow another fruit's picture.
  if (product.slug === "garnish" && flavor) return <span className={styles.noPhoto}>Photo coming soon</span>;
  return <ProductPackshot slug={product.slug} className={className} alt={alt} sizes={sizes} eager={eager} thumb={thumb} />;
}
