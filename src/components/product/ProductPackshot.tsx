import { getProductPackshot } from "@/data/product-packshots";

export function ProductPackshot({ slug, sizes, alt, className, eager = false, thumb = false }: {
  slug: string;
  sizes: string;
  alt?: string;
  className?: string;
  eager?: boolean;
  /** Small lazy thumbnail: one 160 px webp, no srcset. */
  thumb?: boolean;
}) {
  const pack = getProductPackshot(slug);
  if (!pack) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- local responsive packshots are pre-sized for the static Worker
    <img
      src={thumb ? pack.thumb : pack.src}
      srcSet={thumb ? undefined : pack.srcSet}
      sizes={thumb ? undefined : sizes}
      alt={alt ?? pack.alt}
      width={thumb ? 160 : 640}
      height={thumb ? 160 : 640}
      className={className}
      loading={eager && !thumb ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      draggable={false}
    />
  );
}
