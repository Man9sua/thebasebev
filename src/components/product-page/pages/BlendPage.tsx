import { LINE_NUTRITION } from "@/data/line-nutrition";
import type { CSSProperties } from "react";
import { HeroWithFlavours as ProductShopHero } from "../HeroWithFlavours";
import { SiteLink } from "@/components/site/SiteLink";
import {
  Faq,
  Inside,
  Section,
  Stats,
  cx,
  productPageStyles as styles,
  type NutritionSet,
} from "../blocks";
import type { ProductPageProps } from "../types";
import local from "./BlendPage.module.css";
import { ChevronRight } from "@/components/site/Icons";

type Blend = "milkshake" | "frappe";

const milkshakeFaq = [
  { q: "Can your milkshake base replace a soft serve machine?", a: "For milkshakes, yes. A standard commercial blender and ice give a thick, creamy shake, without the cleaning cycles and maintenance contracts of a soft serve machine." },
  { q: "How do you handle lactose or dairy differences across regions?", a: "The base works with any milk: full-fat, low-fat, lactose-free, oat, almond or coconut. Your local distributor can advise on what works best in your market." },
  { q: "Does the powder clump in a humid kitchen?", a: "Keep the zip closed and store the pouch in a dry place below 25 °C, and use a dry scoop. In the blender the base dissolves fully in 30 seconds." },
  { q: "How many cups does one pack make?", a: "One 500 g doypack makes 17 cups of 12 oz, at 30 g of base per cup." },
  { q: "Can I make it without ice?", a: "Yes. Blend with cold milk for a lighter shake. Ice gives the classic thick texture." },
  { q: "Will it hold up for delivery?", a: "The foam holds and does not separate, so the shake arrives looking the way it left the bar." },
  { q: "Is it Halal certified?", a: "Yes. All The Base products are made in HACCP-audited, Halal-certified production in the UAE." },
  { q: "Where can I find ingredients and allergens?", a: "Each flavour has its own spec sheet with ingredients, allergens, nutrition and storage. Ask your distributor for the sheet for your flavour." },
  { q: "Where can I buy it in my country?", a: "Through your local The Base distributor. Use Find your distributor to see contacts for your country." },
];

const frappeFaq = [
  { q: "Will the frappe separate in the heat?", a: "No. Stabilisers in the base keep ice and liquid bound together, so the texture holds at outdoor events, on food trucks and in summer heat." },
  { q: "Is the base hard on blenders?", a: "No. It dissolves fully in 30 seconds and leaves no residue, so a standard commercial blender handles it every day." },
  { q: "Can we adjust the sweetness for our market?", a: "Yes. Our lab can develop a version with the sweetness your market or franchise needs." },
  { q: "How many cups does one pack make?", a: "One 500 g doypack makes 14 cups of 16 oz, at 35 g of base per cup." },
  { q: "Can I make it without espresso?", a: "Yes. The Coffee flavour already carries a coffee taste. Add espresso for a stronger café frappe." },
  { q: "How do I finish it like a café?", a: "Add 20–25 ml of purée or syrup, coat the inside of the cup with caramel or chocolate topping and top with a topping, cheese foam or cold foam." },
  { q: "Will it hold up for delivery?", a: "The texture holds and does not separate, so the frappe arrives looking the way it left the bar." },
  { q: "Is it Halal certified?", a: "Yes. Made in a HACCP and ISO 22000:2018 certified facility in the UAE, Halal certified." },
  { q: "Where can I buy it in my country?", a: "Through your local The Base distributor. Use Find your distributor to see contacts for your country." },
];

const nutrition: Record<Blend, NutritionSet[]> = { milkshake: LINE_NUTRITION.milkshake, frappe: LINE_NUTRITION.frappe };


function BlendHero({ kind, product, assets }: ProductPageProps & { kind: Blend }) {
  const milkshake = kind === "milkshake";
  return <ProductShopHero slug={product.slug} title={product.name} specification={assets.specification}
    lead={milkshake
      ? "The body and taste of your milkshake in one scoop. Thick and creamy, with a foam that holds and does not separate. Works with any syrup or topping, on dairy or plant-based milk."
      : "The body and taste of a café frappe in one scoop. Smooth and creamy, with a texture that holds in the cup. Add espresso, your syrup or purée and finish with a topping."} />;
}

const milkshakeRecipe = [
  { ingredient: "The Base Milkshake", amount: "30 g" },
  { ingredient: "Dairy or plant-based milk", amount: "200 ml" },
  { ingredient: "Ice cubes", amount: "100 ml" },
  { ingredient: "Your syrup or topping", amount: "To taste" },
];

const milkshakeMethod = [
  { label: "Add", text: "Base, milk and ice into the blender jug." },
  { label: "Blend", text: "30 seconds until thick and smooth." },
  { label: "Finish", text: "Top with syrup, cream or a topping and serve." },
];

const frappeMethod = [
  { label: "Milk", value: "200 ml", note: "Any fat content or plant-based" },
  { label: "The Base", value: "35 g", note: "One scoop" },
  { label: "Espresso", value: "30 ml", note: "One shot" },
  { label: "Ice", value: "150 g", note: "Cubes" },
  { label: "Blend 30 seconds", value: "16 oz cup", note: "Smooth and well combined" },
];

function MilkshakeRecipe() {
  return (
    <section className={cx(styles.section, local.band, local.recipe)} aria-labelledby="milkshake-recipe-title">
      <div className={local.recipeIntro}>
        <h2 id="milkshake-recipe-title" className={styles.title}>How to prepare</h2>
        <p>The same milkshake from every barista, in every outlet.</p>
      </div>
      <div className={local.recipeCard}>
        <div className={local.recipeIngredients}>
          <p className={local.recipeYield}>For one 12 oz cup</p>
          <dl>{milkshakeRecipe.map(({ ingredient, amount }) => <div key={ingredient}>
            <dt>{ingredient}</dt><dd>{amount}</dd>
          </div>)}</dl>
        </div>
        <SiteLink href="/knowledge-recipes" className={local.recipeLink}>
          More recipes <ChevronRight className="ds-chevron" />
        </SiteLink>
      </div>
      <ol className={local.recipeMethod}>{milkshakeMethod.map(({ label, text }) => <li key={label}>
        <h3>{label}</h3><p>{text}</p>
      </li>)}</ol>
    </section>
  );
}

function PrepareFrappe() {
  return (
    <Section className={local.band} title="How to prepare" label="How to prepare">
      <div className={cx(local.formula, local.frappeFormula)}>
        {frappeMethod.map((step, i) => <div key={step.label} className={local.formulaPart}>
          {i > 0 && <span className={local.operator} aria-hidden="true">{i === frappeMethod.length - 1 ? "=" : "+"}</span>}
          <div className={cx(local.ingredient, i === frappeMethod.length - 1 && local.result)}>
            <span>{step.label}</span><strong>{step.value}</strong><span>{step.note}</span>
          </div>
        </div>)}
      </div>
      <div className={local.cafeFinish}><strong>Finish like a café</strong>
        <div><b>Flavour</b><p>Purée or syrup to taste, 20–25 ml</p></div>
        <div><b>Walls</b><p>Coat the inside of the cup with caramel or chocolate topping</p></div>
        <div><b>Top</b><p>Topping, cheese foam or cold foam</p></div>
      </div>
    </Section>
  );
}


export function BlendPage(props: ProductPageProps & { kind: Blend }) {
  const { kind, product } = props;
  const milkshake = kind === "milkshake";
  return (
    <main id="main" className={cx(styles.page, local.page, !milkshake && local.frappe)} style={{ "--pp-bg": "#F6F6F4", "--blend-tint": milkshake ? "#F3E4E7" : "#EBDCCB" } as CSSProperties}>
      <BlendHero {...props} />
      <Section className={cx(local.band, milkshake && local.service)} title="Made for service" label="Made for service">
        {milkshake && <p className={local.serviceIntro}>Fast at the bar, simple to store, the same result from every barista.</p>}
        <Stats className={local.stats} items={[
          { value: "30 sec", label: "Preparation time" },
          { value: milkshake ? "17 cups" : "14 cups", label: "From one 500 g doypack" },
          { value: milkshake ? "12 oz" : "16 oz", label: "Per serving" },
          { value: "18 months", label: "Shelf life" },
          { value: "Any blender", label: "No extra equipment" },
          { value: "Room temp", label: "Compact, easy to store" },
        ]} />
      </Section>
      {milkshake ? <MilkshakeRecipe /> : <PrepareFrappe />}
      <Inside className={cx(local.band, local.pack)} sets={nutrition[kind]} tableTitle="Nutrition facts" fullMobile side={<>
        {!milkshake && <div className={local.allergens}><strong>Allergens</strong><p>Contains milk protein (sodium caseinate).</p></div>}
        <div className={local.storage}>
          <strong>Storage</strong>
          {milkshake ? <>
            <div><b>18 months</b><p>Unopened, from production date</p></div>
            <div><b>3 months</b><p>After opening, zip resealed</p></div>
            <div><b>Below 25 °C</b><p>Cool, dry place, away from sunlight</p></div>
          </> : <>
            <p>18 months unopened. Cool, dry and clean place below 25 °C, away from direct sunlight.</p>
            <p>HACCP and ISO 22000:2018 certified facility, Halal</p>
          </>}
          <SiteLink href="/find-your-distributor" className={styles.textLink}>Request your flavour’s spec sheet <ChevronRight className="ds-chevron" /></SiteLink>
        </div>
      </>} />
      <Faq className={local.faq} items={milkshake ? milkshakeFaq : frappeFaq} line={`What baristas and buyers ask most about ${product.name}.`} mobileLimit={99} initiallyOpen={false} mobileDistributor />
    </main>
  );
}
