import { AR_SKU } from "@/data/ar-sku";
import { BAR_IDEAS } from "@/data/bar-ideas";
import { languagePath } from "@/i18n/languages";
import type { CSSProperties } from "react";
import { FaqAccordion, type FaqItem } from "@/components/site/FaqAccordion";
import { Calendar, Clock, Cup, Leaf } from "@/components/site/Icons";
import { TasteThree } from "@/components/shop/TasteThree";
import { ProductAbout } from "@/components/site/ProductAbout";
import { ShipsWorldwide } from "@/components/supply/ShipsWorldwide";
import { SiteLink } from "@/components/site/SiteLink";
import { LoopVideo } from "@/components/video/LoopVideo";
import { SITE_FACTS } from "@/content/site-facts";
import { LINE_ARTICLES, LINE_SEARCH, type LineSearch } from "@/data/line-search";
import { LINE_SEARCH_AR } from "@/data/line-search-ar";
import { saudiLine } from "@/data/saudi-search";
import { marketContacts } from "@/lib/market-contacts";
import { CLIENT_LOGOS, CLIENT_REVIEW, LINE_PAGES, type StepPicture } from "@/data/line-pages";
import { LINE_HERO } from "@/data/line-hero";
import { videosForLine } from "@/data/line-videos";
import { guideAnchor } from "@/data/barista-guide";
import { lineRoute } from "@/lib/line-routes";
import { LINE_NUTRITION } from "@/data/line-nutrition";
import { getProductPackshot } from "@/data/product-packshots";
import { PACK_AMOUNT_TEXT } from "@/i18n/client-text";
import { translator, type LanguageCode, type Translator } from "@/i18n/translate";
import { cupPrice as cupPriceOf } from "@/lib/cup-cost";
import { formatShopMoney, withVat } from "@/lib/shop-payment";
import { skuPageFor, skuPagesForLine, type SkuPage } from "@/lib/sku-pages";
import { cx } from "../blocks";
import { CupCalculator, type CalculatorFlavour } from "../CupCalculator";
import { FlavourPicker, type FlavourOption, type PickerText } from "../FlavourPicker";
import type { ProductPageProps } from "../types";
import styles from "./LinePage.module.css";

// The one page every drink line shares. What differs per line is in src/data/line-pages.ts.

const SAMPLES = "/request-samples";
const PICTURES = "/images/line-pages";
const FACT_ICONS = [Clock, Cup, Leaf, Calendar] as const;
// Where to start when a line has many flavours (Weinschenk: too many choices stop a decision).
// Our pick, not a sales ranking: the classic and, where the line has one, the no added sugar base.
const STARTERS: Record<string, readonly string[]> = { chocolate: ["Hot Chocolate", "No Sugar"], matcha: ["Classic", "Pure"] };
const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];

// "for one cup, ex VAT": the comma is the reader's own, so the join goes through the dictionary too.
const exVat = (t: Translator, text: string) => t("{text}, {vat}", { text, vat: t("ex VAT") });

const pickerText = (t: Translator, portion: string): PickerText => ({
  amounts: Object.fromEntries(Object.entries(PACK_AMOUNT_TEXT).map(([key, value]) => [key, t(value)])) as typeof PACK_AMOUNT_TEXT,
  arrives: t("Arrives {date}"), stock: t(SITE_FACTS.stockDelivery), elsewhere: t("UAE price. For other countries ask for a price with shipping"),
  abroad: t("Sold by our distributor in your country"), onRequest: t("Get price"), askPrice: t("Get price on WhatsApp"), sample: t("Get a free sample"),
  flavour: t("Flavour"), per: exVat(t, t(`{price} per ${portion}`)), details: t("Details"), packs: t("Number of packs"), less: t("One pack less"), more: t("One pack more"),
  add: t("Add to cart"), buy: t("Buy now"), distributor: t("Find your distributor"),
  vat: `${t("Pack prices include VAT.")} ${t(`${SITE_FACTS.delivery.uae.split(". ")[0].replace(/\.$/, "")}.`)}`,
});

const POUCH = { size: "500 g pouch", noun: "pouch" };

const STEP_SIZE: Record<StepPicture, readonly [number, number]> = {
  milk: [65, 133], base: [63, 110], steam: [111, 139], espresso: [104, 96], ice: [104, 106],
  water: [64, 134], sparkling: [64, 134], blend: [86, 136], stir: [70, 134],
};

const certificates = [
  { file: "haccp", alt: "HACCP registered, EIAC", width: 360, height: 208 },
  { file: "iso22000", alt: "ISO 22000 registered, EIAC", width: 360, height: 208 },
  { file: "halal", alt: "Halal UAE", width: 219, height: 219 },
  { file: "brcgs", alt: "BRCGS Food Safety", width: 346, height: 82 },
];

function lineView(line: string, t: Translator) {
  const data = t.deep(LINE_PAGES[line]);
  const source = LINE_PAGES[line];
  const { portion = "cup" } = source;
  const pack = t.deep(source.pack ?? POUCH);
  const noun = (source.pack ?? POUCH).noun;
  const pages = skuPagesForLine(line);
  const byFlavour = new Map(pages.map((page) => [page.content.flavour, page]));
  const featured = source.featured.flatMap((item) => {
    const page = byFlavour.get(item.flavour);
    return page ? [{ ...item, note: t(item.note), label: t.flavour(item.label ?? item.flavour), page }] : [];
  });
  // Sellable flavours are chosen on the page itself, the two leading ones first.
  // A line with no price in the shop yet shows every flavour there too: the picker then asks for the price.
  const ready = [...featured.map((item) => item.page), ...pages.filter((page) => !featured.some((item) => item.page === page))].filter((page) => source.onRequest || page.sellable);
  const rest = pages.filter((page) => !ready.includes(page));

  // A line without groups of its own shows one list. A flavour added to the
  // catalogue but not to a group still gets its row.
  const grouped = new Set(source.groups?.flatMap((group) => group.flavours));
  const groups = (source.groups
    ? [
      ...source.groups.map((group) => ({ title: t(group.title), pages: group.flavours.flatMap((flavour) => byFlavour.get(flavour) ?? []) })),
      { title: t("More"), pages: rest.filter((page) => !grouped.has(page.content.flavour)) },
    ]
    : [
      { title: t("Get price on WhatsApp"), pages: rest },
    ]).filter((group) => group.pages.length);

  const cupsIn = (page: SkuPage) => (
    data.cupPrice === false || source.ownDose?.includes(page.content.flavour)
      ? null
      : Number.parseInt(page.content.numbers.cupsPerPack ?? "", 10) || null
  );
  // One serving is counted from the pack price without VAT: that is the figure a café sets against its margin.
  const cupPrice = (page: SkuPage) => {
    const cups = cupsIn(page);
    return page.unitAmount === null || !cups ? null : formatShopMoney(cupPriceOf(page.unitAmount, cups).exVat);
  };
  // The price at the top is the main flavour's, the first card of the grid below. The cheapest
  // flavour gave Matcha "AED 1.29 a cup" (Pink) over a grid that opened with Classic at AED 1.87.
  const headline = ready.find((page) => page.sellable && page.unitAmount !== null) ?? null;
  const packshot = getProductPackshot(line);
  const options = ready.map((page): FlavourOption => {
    const lead = featured.find((item) => item.page === page);
    const front = page.gallery[0].src;
    const cups = cupsIn(page);
    const perCup = cupPrice(page);
    return {
      flavour: page.content.flavour,
      label: lead?.label ?? t.flavour(page.content.flavour.replace(/ Cubes$/, "")),
      name: page.content.name,
      note: lead?.note,
      // Flavours written in Arabic open their Arabic page from the Arabic line page.
      href: t.locale.startsWith("ar") && AR_SKU[page.path] ? languagePath(page.path, "ar") : page.path,
      image: front
        ? { src: front, srcSet: `${front.replace(/01\.webp$/, "01-400.webp")} 400w, ${front} 1200w`, pouch: false }
        : packshot ? { src: packshot.src, srcSet: packshot.srcSet, pouch: true } : null,
      price: page.unitAmount === null ? "" : formatShopMoney(withVat(page.unitAmount)),
      perCup,
      numbers: data.numbers ?? [
        cups ? [String(cups), t(`${portion}s in a ${noun}`)] : [t("500 g"), t("in a pouch")],
        [data.time, t(portion === "cup" ? "to make a cup" : "to prepare")],
        perCup ? [perCup, exVat(t, t(`for one ${portion}`))] : [t("18 months"), t("shelf life")],
      ],
    };
  });

  return { data, pack, noun, portion, options, groups, cupsIn, cupPrice, headline };
}

function lineQuestions(line: string, t: Translator, search?: LineSearch, distributor?: string | null): FaqItem[] {
  const { lab, serving, questions } = t.deep(LINE_PAGES[line]);
  const nutrition = LINE_NUTRITION[line]?.[0];
  const labText = lab && [t("Ingredients: {x}.", { x: lab.ingredients }), t("Contains: {x}.", { x: lab.contains }), lab.traces && t("May contain traces of: {x}.", { x: lab.traces })].filter(Boolean).join(" ");
  return [
    ...(search?.questions ?? []),
    distributor
      ? { q: "Who delivers in Saudi Arabia?", a: `Our distributor, ${distributor} in Riyadh. Ask them for the price in riyals, the stock and the delivery day in your city.` }
      : { q: t("How fast is delivery?"), a: t(SITE_FACTS.delivery.uae) },
    ...(labText ? [{ q: t("Ingredients and allergens"), a: labText }] : []),
    { q: t("Can I taste it first?"), a: distributor ? "Yes. Samples are free. Leave a request and the team in Riyadh will contact you." : t(`Yes. Samples are free. Or come to our showroom in ${SITE_FACTS.showroom.area}, ${SITE_FACTS.showroom.city}: ${SITE_FACTS.showroom.hours}.`) },
    ...questions,
    ...(nutrition && serving ? [{ q: t("What is in one serving?"), a: `${nutrition.rows.map((row) => `${t(row.label)}: ${t(row.value)}`).join(", ")}. ${serving}.` }] : []),
    { q: t("How do I store it?"), a: t(LINE_PAGES[line].storage ?? "In a cool, dry place below 25 °C, away from direct sunlight. Shelf life is 18 months.") },
    { q: t("Where can I buy it in my country?"), a: t(`Through our distributors in ${SITE_FACTS.distributorCountries} countries. Find yours on the Distributors page.`) },
  ];
}

export function LinePage({ product, lang = "en", market }: Pick<ProductPageProps, "product" | "market"> & { lang?: LanguageCode }) {
  const t = translator(lang);
  const line = product.slug;
  const name = t(product.name);
  const search = lang === "en" ? LINE_SEARCH[line] : lang === "ar" ? LINE_SEARCH_AR[line] : undefined;
  const saudi = saudiLine(market, line);
  const view = lineView(line, t);
  const { data, pack, noun, portion, groups, cupsIn, cupPrice } = view;
  // Prices are for the UAE. Another country asks its distributor.
  const headline = saudi ? null : view.headline;
  const options = saudi ? view.options.map((option) => ({ ...option, price: "", perCup: null, numbers: option.numbers.filter(([value]) => !value.startsWith("AED")) })) : view.options;
  const count = (value: number) => (lang === "en" ? NUMBERS[value] ?? String(value) : String(value));
  // "Hot Chocolate Classic" and "Mango Cubes" repeat the name of the line the visitor is already on.
  const videos = videosForLine(line);
  const shortName = (flavour: string) => t.flavour(line === "chocolate" ? flavour.replace(/^Hot Chocolate /, "") : line === "garnish" ? flavour.replace(/ Cubes$/, "") : flavour);
  const pouchCups = headline && cupsIn(headline);
  const perCup = headline && cupPrice(headline);
  const restCount = groups.reduce((sum, group) => sum + group.pages.length, 0);
  // The flavour count already names the flavours priced on request.
  const onRequestSaid = Boolean(search && lang === "en" && options.length > 1 && restCount > 0);

  return (
    <main id="main" className={cx(styles.page, data.dark && styles.onDark)} style={{ "--deep": data.deep, "--glow": data.glow } as CSSProperties}>
      <section id="line-hero" className={styles.hero} aria-labelledby="product-title" data-product-shop-hero={line}>
        <nav className={styles.crumbs} aria-label={t("Breadcrumb")} data-crumbs>
          <SiteLink href={t.href("/")}>{t("Home")}</SiteLink><span aria-hidden="true">›</span>
          <SiteLink href={t.href("/shop")}>{t("Products")}</SiteLink><span aria-hidden="true">›</span>
          <SiteLink href={t.href(product.route)} aria-current="page">{name}</SiteLink>
        </nav>
        <div className={styles.scene}>
          <span className={styles.markThe} aria-hidden="true" />
          <span className={styles.markWord} aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized cutout with its own shadow */}
          <img src={`${PICTURES}/${line}/hero-1280.webp`} srcSet={`${PICTURES}/${line}/hero-720.webp 720w, ${PICTURES}/${line}/hero-1280.webp 1280w`}
            sizes="(max-width: 767px) 100vw, 53vw" width={1280} height={1384} fetchPriority="high" decoding="async"
            alt={data.heroAlt} />
        </div>
        <div className={styles.intro}>
          <p className={styles.name}>{name}</p>
          <h1 className={styles.keyword} id="product-title">{saudi?.h1 ?? t(LINE_HERO[line].h1)}</h1>
          <p className={styles.lead}>{data.lead}</p>
          {headline?.unitAmount && (
            <div className={styles.price}>
              <p className={styles.priceNote}>{t("Price from")}</p>
              <dl className={styles.plaque}>
                <div><dt>{pouchCups ? t(`${noun[0].toUpperCase()}${noun.slice(1)}, {n} ${portion}s`, { n: pouchCups }) : pack.size}</dt><dd>{formatShopMoney(withVat(headline.unitAmount))} <small>{t("incl. VAT")}</small></dd></div>
                {perCup && <div><dt>{t(`One ${portion}`)}</dt><dd>{perCup} <small>{t("ex VAT")}</small></dd></div>}
              </dl>
            </div>
          )}
          <div className={styles.acts}>
            <SiteLink href={`${t.href(product.route)}#flavours`} className={cx(styles.act, styles.dark)} data-location="line_hero">{t("Choose a flavour")}</SiteLink>
            <SiteLink href={t.href(SAMPLES)} className={cx(styles.act, styles.glass)} data-location="line_hero">{t("Get a free sample")}</SiteLink>
          </div>
        </div>
      </section>

      <section className={styles.facts} aria-label={t("Made for service")}>
        <ul>
          {data.facts.map(([title, text], i) => {
            const Icon = FACT_ICONS[i];
            return <li key={title}><span className={styles.icon}><Icon size={30} /></span><strong>{title}</strong><p>{text}</p></li>;
          })}
        </ul>
      </section>

      <section className={styles.trusted} aria-label={t("Who uses The Base")}>
        <p>{t(`${SITE_FACTS.pointsOfSaleLabel} in ${SITE_FACTS.countriesLabel} make drinks with ${SITE_FACTS.brand}`)}</p>
        {CLIENT_LOGOS.length > 0 && (
          <ul>
            {CLIENT_LOGOS.map((logo) => (
              // eslint-disable-next-line @next/next/no-img-element -- logos ship pre-sized
              <li key={logo.name}><img src={logo.src} alt={logo.name} width={logo.width} height={logo.height} loading="lazy" decoding="async" /></li>
            ))}
          </ul>
        )}
      </section>

      {search && (
        <section className={styles.section} aria-labelledby="intro-title">
          <h2 id="intro-title" className={styles.title}>{saudi ? "For cafés in Riyadh, Jeddah and other cities" : search.intro.title}</h2>
          <p className={cx(styles.sub, styles.wide)}>{saudi?.intro ?? search.intro.text}</p>
        </section>
      )}

      <section id="flavours" className={styles.section} aria-labelledby="flavours-title">
        <h2 id="flavours-title" className={styles.title}>{search?.flavours ?? t("Choose a flavour")}</h2>
        <p className={styles.sub}>{saudi ? "The distributor in Riyadh gives the price and confirms the stock." : data.onRequest ? t("Choose a flavour and ask for the price. We reply with the price, the stock and the delivery day.") : onRequestSaid ? `${options.length + restCount} flavours. ${options.length} are in the online shop, the other ${restCount} are priced on request.` : options.length === 0 ? t("Order on WhatsApp. We confirm the stock and the delivery day.") : options.length === 1 ? t("One flavour is ready to order now.") : t("{n} flavours are ready to order now.", { n: count(options.length) })}{options.length > 0 && groups.length > 0 && !onRequestSaid && ` ${t("Ask us for a price on the rest.")}`}</p>
        {lang === "en" && !saudi && options.length >= 4 && (() => {
          const wanted = STARTERS[line];
          const picks = (wanted ? wanted.map((word) => options.find((option) => shortName(option.flavour).toLowerCase() === word.toLowerCase()) ?? options.find((option) => shortName(option.flavour).toLowerCase().includes(word.toLowerCase()))).filter(Boolean) : options.slice(0, 2)).slice(0, 2) as typeof options;
          return picks.length === 2 ? <p className={styles.start}>New to {name.toLowerCase()}? Start with <strong>{shortName(picks[0].flavour).replace(/^Hot Chocolate$/, "Classic")}</strong> and <strong>{shortName(picks[1].flavour)}</strong>.</p> : null;
        })()}
        {options.length > 0 && <FlavourPicker line={line} lineName={data.onRequest ? "" : name} options={options} pack={pack.size} portion={portion} act={styles.act} dark={styles.dark} hero="line-hero" text={lang === "en" ? undefined : pickerText(t, portion)} locale={t.locale} />}
        {groups.length > 0 && (
          <div className={styles.more}>
            <h3>{options.length === 0 ? t("{n} flavours", { n: restCount }) : t(restCount === 1 ? "{n} more flavour" : "{n} more flavours", { n: restCount })}</h3>
            <div className={styles.moreGroups}>
              {groups.map((group) => (
                <div key={group.title}>
                  {groups.length > 1 && <h4>{group.title}</h4>}
                  <ul>
                    {group.pages.map((page) => (
                      <li key={page.path}>
                        <SiteLink href={page.path}><span>{shortName(page.content.flavour)}</span><span>{saudi || page.unitAmount === null ? t("Get price") : formatShopMoney(withVat(page.unitAmount))}</span></SiteLink>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {lang === "en" && !saudi && (() => {
        // English pages only for now: the calculator's labels are not in the translation books yet.
        const flavours = view.options.flatMap((option): CalculatorFlavour[] => {
          const page = skuPageFor(line, option.flavour);
          const cups = page && cupsIn(page);
          return page && cups && page.unitAmount !== null ? [{ label: shortName(option.flavour), cups, cupFils: cupPriceOf(page.unitAmount, cups).exVat }] : [];
        });
        return flavours.length > 0 && (
          <section className={styles.section} aria-labelledby="calc-title">
            <h2 id="calc-title" className={styles.title}>{`What a ${portion} costs you`}</h2>
            <p className={styles.sub}>{`Enter how many ${portion}s you sell a day and your menu price. The base cost comes from today's shop price.`}</p>
            <CupCalculator flavours={flavours} portion={portion} pack={noun} />
          </section>
        );
      })()}

      {data.bulk && !saudi && (
        <section className={styles.section} aria-labelledby="bulk-title">
          <h2 id="bulk-title" className={styles.title}>{t("Bulk pouches")}</h2>
          <p className={styles.sub}>{t("Every flavour also comes loose, for bars that weigh 1 g per drink. Order on WhatsApp, we confirm the stock and the delivery day.")}</p>
          <div className={styles.guide}>
            <table>
              <thead><tr><th scope="col">{t("Pack")}</th><th scope="col">{t("Drinks")}</th><th scope="col">{t("Price")}</th><th scope="col">{t("One drink")}</th></tr></thead>
              <tbody>{data.bulk.map((row) => (
                <tr key={row.size}>
                  <th scope="row">{t(row.size)}</th>
                  <td>{row.portions}</td>
                  <td>{formatShopMoney(withVat(row.unitAmount))} <small>{t("incl. VAT")}</small></td>
                  <td>{formatShopMoney(Math.round(row.unitAmount / row.portions))} <small>{t("ex VAT")}</small></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <div className={styles.acts}>
            <a href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, I would like ${name} in bulk pouches. Flavour:\nhttps://thebasebev.com/ae${product.route}?utm_source=whatsapp&utm_medium=line_bulk`)}`}
              className={cx(styles.act, styles.dark)} target="_blank" rel="noopener noreferrer" data-location="line_bulk">{t("Order bulk on WhatsApp")}</a>
          </div>
        </section>
      )}

      {BAR_IDEAS[line] && lang === "en" && (
        <section className={styles.section} aria-labelledby="bar-idea-title">
          <h2 id="bar-idea-title" className={styles.title}>{BAR_IDEAS[line].title}</h2>
          <p className={styles.sub}>{BAR_IDEAS[line].text}</p>
          <ul className={styles.barIdea}>
            {BAR_IDEAS[line].pictures.map((picture) => (
              // eslint-disable-next-line @next/next/no-img-element -- pre-sized webp
              <li key={picture.src}><img src={picture.src} alt={picture.alt} width={720} height={964} loading="lazy" decoding="async" /></li>
            ))}
          </ul>
        </section>
      )}

      {search?.guide && (
        <section className={styles.section} aria-labelledby="guide-title">
          <h2 id="guide-title" className={styles.title}>{search.guide.title}</h2>
          <p className={styles.sub}>{search.guide.text}</p>
          <div className={styles.guide}>
            <table>
              <thead><tr><td />{search.guide.columns.map((column) => <th key={column.name} scope="col">{column.flavour ? <SiteLink href={skuPageFor(line, column.flavour)?.path ?? product.route}>{column.name}</SiteLink> : column.name}</th>)}</tr></thead>
              <tbody>{search.guide.rows.map(([label, ...cells]) => <tr key={label}><th scope="row">{label}</th>{cells.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </section>
      )}

      <section id="how-to-prepare" className={styles.section} aria-labelledby="prepare-title">
        <h2 id="prepare-title" className={styles.title}>{search?.prepare ?? data.howTo ?? t("How to make one cup")}</h2>
        <div className={videos.length > 0 ? styles.make : undefined}>
          <ol className={styles.steps} data-steps={data.steps.length}>
            {data.steps.map((step) => (
              <li key={step.picture}>
                <span aria-hidden="true" className={styles.picture} style={{ "--picture": `url("${PICTURES}/shared/prep-${step.picture}.svg")`, aspectRatio: STEP_SIZE[step.picture].join(" / ") } as CSSProperties} />
                <div><strong>{step.value}</strong><p>{step.text}</p></div>
              </li>
            ))}
          </ol>
          {videos.length > 0 && (
            <ul className={styles.videos}>
              {videos.map((video) => {
                const product = skuPageFor(line, video.flavour);
                const label = shortName(video.flavour);
                return (
                  <li key={video.file}>
                    <LoopVideo file={video.file} pauseLabel={t("Pause video")} playLabel={t("Play video")} />
                    {product ? <SiteLink href={product.path}>{label}</SiteLink> : label}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        {/* Kalbach: the next question after one cup is "and iced, and blended?". Answer it where it comes up. */}
        {guideAnchor(lineRoute(line)) && <p className={styles.sub}><SiteLink href={t.href(guideAnchor(lineRoute(line))!)} className="ds-link">{t("Doses for hot, iced and blended drinks")}</SiteLink></p>}
      </section>

      {search && (
        <section className={cx(styles.section, styles.reads)} aria-label={lang === "en" ? "More about the drink" : name}>
          {search.blocks.map((block) => (
            <div key={block.title}>
              <h2 className={styles.title}>{block.title}</h2>
              <p className={styles.sub}>{block.text}</p>
              <ul>{block.links.map(([href, label]) => <li key={href}><SiteLink href={href}>{label}</SiteLink></li>)}</ul>
            </div>
          ))}
        </section>
      )}

      {data.recipes.length > 0 && (
        <section className={styles.section} aria-labelledby="recipes-title">
          <h2 id="recipes-title" className={styles.title}>{search?.recipes ?? t(data.onePouch ? "{n} drinks from one pouch" : "{n} recipes", { n: count(data.recipes.length) })}</h2>
          <p className={styles.sub}>{data.onePouch ? t("You stock one base and sell {n} drinks.", { n: count(data.recipes.length).toLowerCase() }) : t(portion === "cup" ? "Doses for one cup." : portion === "drink" ? "Doses for one drink." : "Doses for one serving.")}</p>
          <div className={styles.recipes}>
            {data.recipes.map((recipe) => (
              <article key={recipe.name} className={styles.recipe}>
                <h3>{recipe.name}</h3>
                <p>{recipe.serve}</p>
                <dl>{recipe.rows.map(([item, dose]) => <div key={item}><dt>{item}</dt><dd>{dose}</dd></div>)}</dl>
                <p>{recipe.method}</p>
              </article>
            ))}
          </div>
          <p className={styles.sub}><SiteLink href={t.href("/my-menu")} className="ds-link">{t("Print recipe cards for your team")}</SiteLink></p>
        </section>
      )}

      {lang === "en" && LINE_ARTICLES[line] && (
        <section className={cx(styles.section, styles.reads)} aria-labelledby="articles-title">
          <div>
            <h2 id="articles-title" className={styles.title}>Recipes with this base</h2>
            <ul>{LINE_ARTICLES[line].map(([href, label]) => <li key={href}><SiteLink href={href}>{label}</SiteLink></li>)}</ul>
          </div>
        </section>
      )}

      {lang === "en" && <TasteThree line={line} flavours={options.map((option) => option.flavour)} />}

      {CLIENT_REVIEW && (
        <section className={styles.section} aria-label={t("What a client says")}>
          <figure className={styles.review}>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized portrait */}
            {CLIENT_REVIEW.photo && <img src={CLIENT_REVIEW.photo} alt="" width={144} height={144} loading="lazy" decoding="async" />}
            <div>
              <blockquote>{CLIENT_REVIEW.quote}</blockquote>
              <figcaption>{CLIENT_REVIEW.person}<br />{CLIENT_REVIEW.place}</figcaption>
            </div>
          </figure>
        </section>
      )}

      {!saudi && <ShipsWorldwide t={t} className={styles.section} titleClass={styles.title} textClass={cx(styles.sub, styles.wide)} />}

      <section className={styles.section} aria-labelledby="own-title">
        <div className={styles.own}>
          <div>
            <h2 id="own-title" className={styles.title}>{t("Your own flavour")}</h2>
            <p>{data.outside ? t("Describe the drink. Private label and custom flavours are available through our R&D team.") : t(`Describe the drink. Our technologists develop the base, you taste it, and our UAE factory makes it. ${SITE_FACTS.newProductMinimum}.`)}</p>
            <SiteLink href={lang === "en" ? "/rnd#rnd-form" : `${t.href("/private-labeling")}#brief`} className={cx(styles.act, styles.glass)}>{t("Describe your flavour")}</SiteLink>
          </div>
          <div className={cx(styles.blank, data.plainPack && styles.plain)} aria-hidden="true">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized cutout */}
              <img src={`${PICTURES}/${line}/pouch-blank.webp`} alt="" width={524} height={data.plainPack ? 437 : 857} loading="lazy" decoding="async" />
              {!data.plainPack && <span>{t("Your flavour")}</span>}
            </div>
          </div>
        </div>
      </section>

      <FaqAccordion
        id="product-faq" title={t("Before you order")} className={styles.questions} items={lineQuestions(line, t, search, saudi && marketContacts(market).company)} limit={search ? 8 : undefined}
        intro={data.outside ? t("Ask us for the specification of your flavour: ingredients, allergens and storage.") : t("Made in our own factory in the UAE. Certified to HACCP, ISO 22000, Halal and BRCGS.")}
        link={(
          <>
            <span className={styles.certs}>
              {!data.outside && certificates.map((item) => (
                // eslint-disable-next-line @next/next/no-img-element -- certificate marks ship pre-sized
                <span key={item.file}><img src={`${PICTURES}/shared/cert-${item.file}.webp`} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" /></span>
              ))}
            </span>
            <a href={`${saudi ? marketContacts(market).whatsapp.href : SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, I have a question about ${product.name}.\nhttps://thebasebev.com/${saudi ? "sa" : "ae"}${product.route}?utm_source=whatsapp&utm_medium=line_questions`)}`}
              className={cx(styles.act, styles.dark)} target="_blank" rel="noopener noreferrer" data-location="line_questions">{t("Ask on WhatsApp")}</a>
          </>
        )}
      />
      <div className={styles.about}><ProductAbout line={line} lang={lang} /></div>
    </main>
  );
}
