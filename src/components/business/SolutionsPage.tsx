import base from "@/components/about/AboutPage.module.css";
import shared from "@/components/private-label/PrivateLabelPage.module.css";
import { SiteLink } from "@/components/site/SiteLink";
import { LINE_PAGES } from "@/data/line-pages";
import { MENU_DRINKS } from "@/data/menu-drinks";
import { getProduct } from "@/data/products";
import { SITE_FACTS } from "@/content/site-facts";
import { baseCost } from "@/lib/my-menu";
import { UAE_VAT_MULTIPLIER } from "@/lib/uae-terms";
import styles from "./Business.module.css";

// A buyer rarely starts from a product line. They start from a task on their bar.
// Every list below is read from the tested recipes and the line pages, so it stays true when they change.
const names = (drinks: readonly { name: string; line: string }[], count: number) => drinks.slice(0, count).map((drink) => `${drink.name} (${drink.line})`);

const noMachine = MENU_DRINKS.filter((drink) => !drink.tools.includes("espresso"));
const noTools = MENU_DRINKS.filter((drink) => drink.tools.every((tool) => tool === "pantry"));
// What stands on almost every coffee bar: a steam wand, an espresso machine and a shaker. No blender, no syrups, no fruit.
const BAR: readonly string[] = ["steam", "espresso", "shaker"];
const fromTheBar = MENU_DRINKS.filter((drink) => drink.tools.every((tool) => BAR.includes(tool)));
const priced = MENU_DRINKS.flatMap((drink) => { const cost = baseCost(drink, 0); return cost === null || drink.tools.includes("frother") ? [] : [{ drink, cost }]; }).sort((a, b) => a.cost - b.cost);
const plantMilk = Object.entries(LINE_PAGES).filter(([, page]) => page.facts.some(([title]) => /plant milk|any milk/i.test(title))).map(([line]) => ({ line, name: getProduct(line)?.name ?? line }));
const money = (fils: number) => `AED ${(fils / 100).toFixed(2)}`;
// The cost of a serving is counted without VAT. The same serving with VAT follows in brackets, as on every page that shows one.
const servingCost = (fils: number) => `${money(fils)} ex VAT (${money(fils * UAE_VAT_MULTIPLIER)} incl. VAT)`;

export function SolutionsPage() {
  const tasks = [
    {
      id: "nothing-new",
      title: "New drinks with nothing new to buy but the base",
      text: `${fromTheBar.length} recipes need only the base, milk or water, ice and, for some, espresso. No blender, no syrups, no fresh fruit: a steam wand and a shaker do the work.`,
      list: names(fromTheBar, 12),
      links: [["/my-menu", "Tick what stands on your bar"], ["/request-samples", "Get free samples"]],
    },
    {
      id: "no-machine",
      title: "A drink menu without an espresso machine",
      text: `${noMachine.length} of our ${MENU_DRINKS.length} tested recipes need no espresso. A steam wand, a shaker or a blender is enough, and some need only a spoon.`,
      list: names(noMachine.filter((drink, index, all) => all.findIndex((other) => other.line === drink.line) === index), 6),
      links: [["/my-menu", "Build a menu from your equipment"], ["/chocolate", "Chocolate"], ["/matcha", "Matcha"], ["/iced-tea", "Iced Tea"]],
    },
    {
      id: "less-sugar",
      title: "Less sugar on the menu",
      text: "Three ways, from the lightest change to a separate line on the menu.",
      list: ["Sugar Free sachets: flavour with 0 g sugar and no sweeteners, the guest sweetens the cup", "Chocolate No Added Sugar: a hot chocolate that takes any syrup or none", "Tea sachets: tea only, no sugar in the sachet"],
      links: [["/sugar-free", "Sugar Free"], ["/chocolate", "Chocolate"], ["/tea", "Tea"]],
    },
    {
      id: "plant-milk",
      title: "Drinks on oat, almond or coconut milk",
      text: `${plantMilk.length} lines are tested with plant milk at the same dose as with dairy.`,
      list: plantMilk.map((item) => item.name),
      links: plantMilk.slice(0, 4).map((item) => [`/${item.line}`, item.name] as const),
    },
    {
      id: "rush-hour",
      title: "A faster bar at rush hour",
      text: `${noTools.length} recipes are made with no machine at all: weigh the base, add water or milk, stir. A new barista learns them on the first shift.`,
      list: names(noTools, 6),
      links: [["/cordial", "Cordial"], ["/iced-tea", "Iced Tea"], ["/chai-latte", "Chai Latte"]],
    },
    {
      id: "cup-cost",
      title: "A lower cost per cup",
      text: "The base in one cup at the price of one pack from our shop. The cheapest recipe of each line is shown. Milk, espresso, ice and the cup are yours to add.",
      list: priced.filter((item, index, all) => all.findIndex((other) => other.drink.line === item.drink.line) === index).slice(0, 6).map(({ drink, cost }) => `${drink.name} (${drink.line}): ${servingCost(cost)}`),
      links: [["/my-menu", "See the cost for your cup size"], ["/prices", "Price list"]],
    },
  ] as const;

  return (
    <main id="main" className={`${base.page} ${shared.page} ${styles.downloads}`}>
      <section className={styles.top} aria-labelledby="so-title">
        <h1 id="so-title">Drink solutions for your bar</h1>
        <p>Start from the task, not from the catalogue. Each answer below comes from our tested recipes.</p>
        <nav className={`${styles.jump} ${styles.tasks}`} aria-label="Tasks">
          {tasks.map((task) => <a key={task.id} href={`#${task.id}`}>{task.title}</a>)}
        </nav>
      </section>

      {tasks.map((task) => (
        <section key={task.id} id={task.id} className={`${shared.section} ${styles.task}`} aria-labelledby={`so-${task.id}`}>
          <div className={shared.head}><h2 id={`so-${task.id}`}>{task.title}</h2><p>{task.text}</p></div>
          <ul className={shared.ticks}>{task.list.map((item) => <li key={item}>{item}</li>)}</ul>
          <p className={styles.links}>{task.links.map(([href, label]) => <SiteLink key={href} href={href} className={base.more}>{label}</SiteLink>)}</p>
        </section>
      ))}

      <section className={`${shared.section} ${styles.last}`} aria-labelledby="so-next">
        <div className={shared.proof}>
          <h2 id="so-next">Your task is not here?</h2>
          <p>Tell us what the bar struggles with. Our technologists answer with a recipe and samples. The showroom in Dubai is open {SITE_FACTS.showroom.hoursSentence}.</p>
          <SiteLink href="/request-samples" className={`${base.act} ${base.dark}`}>Get free samples</SiteLink>
          <SiteLink href="/contacts" className={base.more}>Write to us</SiteLink>
        </div>
      </section>
    </main>
  );
}
