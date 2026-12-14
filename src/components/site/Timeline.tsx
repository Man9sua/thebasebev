import styles from "./Timeline.module.css";

// Steps as a thin horizontal line with a dot per step and the text under it (Design V2):
// no cards, no red numbers. Vertical on phones. tone="dark" for a dark section.
export function Timeline({ items, tone = "light", className }: {
  items: readonly { title: string; body: string }[];
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <ol className={`${styles.timeline} ${tone === "dark" ? styles.dark : ""} ${className ?? ""}`} style={{ ["--steps" as string]: items.length }}>
      {items.map((step) => (
        <li key={step.title}>
          <h3 className={styles.title}>{step.title}</h3>
          <p className={styles.body}>{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
