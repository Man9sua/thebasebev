import styles from "./Timeline.module.css";

// Steps of a process. Each step is the vessel from the logo, and the drink in it rises
// from the first step to the last, so the last one is filled to the rim. tone="dark" for a dark section.
export function Timeline({ items, tone = "light", className }: {
  items: readonly { title: string; body: string }[];
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <ol className={`${styles.timeline} ${tone === "dark" ? styles.dark : ""} ${className ?? ""}`} style={{ ["--steps" as string]: items.length }}>
      {items.map((step, index) => (
        <li key={step.title}>
          <span className={styles.vessel} aria-hidden="true">
            <span className={styles.level} style={{ height: `${Math.round(((index + 1) / items.length) * 84)}%` }} />
          </span>
          <h3 className={styles.title}>{step.title}</h3>
          <p className={styles.body}>{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
