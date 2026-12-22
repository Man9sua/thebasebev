import { SiteLink } from "@/components/site/SiteLink";
import type { RecipeCardData } from "@/lib/recipes";
import styles from "./Recipes.module.css";

export function RecipeCard({ card }: { card: RecipeCardData }) {
  const hot = card.temperature === "hot";
  return (
    <SiteLink href={card.path} className={styles.card}>
      {card.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- static export, images ship pre-sized
        <img className={styles.cardImage} src={card.image} alt={card.imageAlt} width={600} height={750} loading="lazy" />
      ) : (
        <span className={styles.cardPlaceholder} role="img" aria-label={`${card.title}, photo coming soon`}>Photo coming soon</span>
      )}
      <span className={styles.cardBody}>
        <span className={styles.cardTitle}>{card.title}</span>
        <span className={styles.cardMeta}>
          <span>{card.lineName}</span>
          <span className={styles.temp} aria-label={hot ? "Hot drink" : card.temperature === "blended" ? "Blended drink" : "Cold drink"}>
            {hot ? "♨ Hot" : card.temperature === "blended" ? "◎ Blended" : "❄ Cold"}
          </span>
        </span>
      </span>
    </SiteLink>
  );
}
