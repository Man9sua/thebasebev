import type { ReactNode } from "react";
import { AnimatedDetails } from "@/components/product-page/AnimatedDetails";
import { faqPage } from "@/lib/structured-data";
import styles from "./FaqAccordion.module.css";

// One questions block for the whole site: title and one link on the left, accordion with a
// plus in a circle on the right, FAQPage markup, at most 6 questions per page.
export const FAQ_LIMIT = 6;

export type FaqItem = { q: ReactNode; a: ReactNode; text?: string };

export function FaqAccordion({ items, title = "Questions", intro, link, id = "faq", schema = true, schemaAlso, tone = "paper", className, limit = FAQ_LIMIT }: {
  items: readonly FaqItem[];
  title?: ReactNode;
  intro?: ReactNode;
  link?: ReactNode;
  id?: string;
  // Off when the page already emits FAQPage markup (blog articles).
  schema?: boolean;
  // Questions another block of the same page shows above this one, with its own `schema` off.
  // A page carries one FAQPage, so they are marked up here, in the order the page shows them.
  schemaAlso?: readonly FaqItem[];
  tone?: "paper" | "white";
  className?: string;
  limit?: number;
}) {
  const shown = items.slice(0, limit);
  if (!shown.length) return null;
  const marked = [...(schemaAlso ?? []), ...shown];
  const plain = marked.every(item => typeof item.q === "string" && (typeof item.a === "string" || item.text));
  return (
    <section className={[styles.faq, tone === "white" ? styles.white : "", className].filter(Boolean).join(" ")} aria-labelledby={`${id}-title`}>
      {schema && plain && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqPage(marked.map(item => ({ q: item.q as string, a: item.text ?? (item.a as string) }))) }} />
      )}
      <div className={styles.inner}>
        <div className={styles.aside}>
          <h2 id={`${id}-title`} className={styles.title}>{title}</h2>
          {intro && <p className={styles.intro}>{intro}</p>}
          {link && <p className={styles.link}>{link}</p>}
        </div>
        <div className={styles.list}>
          {shown.map((item, index) => (
            <AnimatedDetails key={index} className={styles.item} summaryClassName={styles.question} initiallyOpen={index === 0}
              summary={<><span data-faq-question>{item.q}</span><span className={styles.plus} aria-hidden="true" /></>}>
              <div className={styles.answer}>{item.a}</div>
            </AnimatedDetails>
          ))}
        </div>
      </div>
    </section>
  );
}
