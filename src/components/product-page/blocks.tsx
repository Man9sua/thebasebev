import { FaqAccordion } from "@/components/site/FaqAccordion";
import type { CSSProperties, ReactNode } from "react";
import { SiteLink } from "@/components/site/SiteLink";
import { HeroWithFlavours } from "./HeroWithFlavours";
import styles from "./ProductPage.module.css";
import { ChevronRight } from "@/components/site/Icons";

export const cx = (...names: Array<string | false | null | undefined>) => names.filter(Boolean).join(" ");

type WithClass = { className?: string; style?: CSSProperties };

function Responsive({ desktop, mobile }: { desktop: ReactNode; mobile?: ReactNode }) {
  if (mobile === undefined) return <>{desktop}</>;
  return (
    <>
      <span className={styles.desktopOnly}>{desktop}</span>
      <span className={styles.mobileOnly}>{mobile}</span>
    </>
  );
}

function FlavourEnquiryLink({ className, children = <>Talk to R&amp;D <ChevronRight className="ds-chevron" /></> }: { className?: string; children?: ReactNode }) {
  return (
    <SiteLink href="/rnd#rnd-form" className={className ?? styles.textLink}>
      {children}
    </SiteLink>
  );
}

export function Section({
  title,
  side,
  children,
  className,
  style,
  label,
}: WithClass & { title: ReactNode; side?: ReactNode; children?: ReactNode; label: string }) {
  return (
    <section id={label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")} className={cx(styles.section, className)} style={style} aria-label={label} data-reveal>
      {side ? (
        <div className={styles.sectionHead}>
          <h2 className={styles.title}>{title}</h2>
          <p className={cx(styles.side, styles.desktopOnly)}>{side}</p>
        </div>
      ) : (
        <h2 className={styles.title}>{title}</h2>
      )}
      {children}
    </section>
  );
}

export function Hero({ slug, title, lead }: {
  slug: string;
  title: ReactNode;
  lead: { desktop: ReactNode; mobile?: ReactNode };
}) {
  return <HeroWithFlavours slug={slug} title={title} lead={<Responsive {...lead} />} />;
}

// Big figure, small lowercase unit: "30" + "sec", "18" + "months". Text values ("No whisk")
// stay as words in sentence case.
function Figure({ value }: { value: ReactNode }) {
  if (typeof value !== "string") return <>{value}</>;
  const match = /^(\d[\d.,+]*)(?:\s*([A-Za-z°%][A-Za-z°% ]*))?$/.exec(value.trim());
  if (!match) return <>{value}</>;
  const [, number, unit] = match;
  if (unit === "%") return <>{number}%</>;
  return <>{number}{unit !== undefined && <span className={styles.figureUnit}>{"\u00a0"}{unit.toLowerCase().replace(/^°c$/, "°C")}</span>}</>;
}

type Stat = { value: ReactNode; label: ReactNode };

export function Stats({ items, columns = 3, className }: { items: Stat[]; columns?: number; className?: string }) {
  return (
    <div className={cx(styles.stats, className)} style={{ "--cols": columns } as CSSProperties}>
      {items.map((item, i) => (
        <div key={i} className={styles.stat}>
          <span className={styles.statValue}><Figure value={item.value} /></span>
          <span className={styles.statLabel}>{item.label}</span>
        </div>
      ))}
    </div>
  );
}


type Question = { q: ReactNode; a: ReactNode };

// Line pages use the site-wide questions block; the left column carries one text link.
export function Faq({
  items,
  line = "Ready to try it in your café?",
  ownFlavour = true,
  className,
  title = "Questions",
}: {
  items: Question[];
  line?: ReactNode;
  mobileLimit?: number;
  distributor?: boolean;
  ownFlavour?: boolean;
  className?: string;
  title?: ReactNode;
  initiallyOpen?: boolean;
  mobileDistributor?: boolean;
}) {
  return (
    <FaqAccordion id="product-faq" items={items} title={title} intro={line} className={className}
      link={ownFlavour ? <FlavourEnquiryLink className="ds-link">Need your own flavour? Talk to R&amp;D <ChevronRight className="ds-chevron" /></FlavourEnquiryLink> : undefined} />
  );
}

export { styles as productPageStyles };
