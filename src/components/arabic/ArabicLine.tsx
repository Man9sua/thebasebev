import Link from "next/link";
import { ArabicShell, arabicStyles as s } from "@/components/arabic/ArabicShell";
import { arabicPath } from "@/lib/arabic-pages";
import { faqPage } from "@/lib/structured-data";
import styles from "./ArabicLine.module.css";

type Props = {
  slug: string;
  h1: string;
  lede: string;
  forms: readonly { title: string; text: string }[];
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  stepsTitle: string;
  steps: readonly string[];
  flavoursTitle: string;
  flavours: readonly string[];
  questions: readonly { q: string; a: string }[];
  /** What the picture shows, in Arabic. */
  picture: string;
};

/** One drink line in Arabic for Saudi Arabia: what it is, the dose, how to make it, questions, samples. */
export function ArabicLine({ slug, h1, lede, forms, columns, rows, stepsTitle, steps, flavoursTitle, flavours, questions, picture }: Props) {
  return (
    <ArabicShell slug={slug}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqPage(questions) }} />
      <section className={`${s.hero} ${styles.top}`}>
        <picture>
          <source media="(max-width: 767px)" srcSet={`/images/line-pages/${slug}/hero-720.webp`} />
          <img src={`/images/line-pages/${slug}/hero-1280.webp`} alt={picture} width={1280} height={1384} fetchPriority="high" />
        </picture>
        <h1 className={s.h1}>{h1}</h1>
        <p className={s.lede}>{lede}</p>
        <div className={s.actions}>
          <Link className={s.primary} href={arabicPath("samples")}>اطلب عينات مجانية</Link>
          <Link className={s.secondary} href={arabicPath("contacts")}>تواصل مع فريق الرياض</Link>
        </div>
      </section>

      <section>
        <h2 className={s.h2}>أيّهما تختار</h2>
        <div className={s.cards}>
          {forms.map((item) => <article key={item.title} className={s.card}><h3 className={s.h3}>{item.title}</h3><p className={s.p}>{item.text}</p></article>)}
        </div>
      </section>

      <section>
        <h2 className={s.h2}>الجرعة لكل كوب</h2>
        <div className={styles.table}>
          <table>
            <thead><tr>{columns.map((name) => (name ? <th key={name} scope="col">{name}</th> : <td key="empty" />))}</tr></thead>
            <tbody>{rows.map(([label, ...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className={s.h2}>{stepsTitle}</h2>
        <ol className={styles.steps}>{steps.map((step) => <li key={step}>{step}</li>)}</ol>
      </section>

      <section>
        <h2 className={s.h2}>{flavoursTitle}</h2>
        <ul className={s.lines}>{flavours.map((name) => <li key={name}>{name}</li>)}</ul>
      </section>

      <section>
        <h2 className={s.h2}>أسئلة شائعة</h2>
        {questions.map(({ q, a }) => <div key={q} className={styles.question}><h3 className={s.h3}>{q}</h3><p className={s.p}>{a}</p></div>)}
      </section>
    </ArabicShell>
  );
}
