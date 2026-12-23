import type { CSSProperties } from "react";
import Image from "next/image";
import type { BlogArt as Art } from "@/data/blog-look";
import styles from "./BlogArt.module.css";

export function BlogArt({ art, sizes, eager = false }: { art: Art; sizes: string; eager?: boolean }) {
  const loading = eager ? ({ loading: "eager", fetchPriority: "high" } as const) : ({ loading: "lazy" } as const);
  if (art.kind === "photo") {
    return <Image className={styles.photo} src={art.src} alt={art.alt} width={art.width} height={art.height} sizes={sizes} {...loading} />;
  }
  return (
    <span className={styles.scene} style={{ backgroundColor: art.tint, "--glass-ratio": art.height / art.width } as CSSProperties}>
      <span className={styles.shadow} aria-hidden="true" />
      <Image className={styles.glass} src={art.glass} alt="" width={art.width} height={art.height} sizes={sizes} {...loading} />
    </span>
  );
}
