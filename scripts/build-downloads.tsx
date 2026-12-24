// Builds the PDF files offered on the site: one specification per product and the catalogue.
// Usage: npx tsx scripts/build-downloads.tsx
//   CHROME=/path/to/chrome   use this browser instead of the Playwright one
//   EXO2=/path/to/font.woff2 use a local copy of the font instead of Google Fonts
import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { BrandMarkVertical } from "../src/components/site/BrandMarkVertical";
import { SITE_FACTS } from "../src/content/site-facts";
import { LINE_PAGES } from "../src/data/line-pages";
import { SKU_PAGES, type SkuPage } from "../src/lib/sku-pages";
import { linePackFile } from "../src/lib/spec-sheets";

(globalThis as { React?: typeof React }).React = React;

const PUBLIC = path.join(process.cwd(), "public");
const { phones, showroom, email } = SITE_FACTS;
const GROUND = "#f1ede8";
const esc = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const logo = renderToStaticMarkup(React.createElement(BrandMarkVertical));
const font = process.env.EXO2
  ? `@font-face{font-family:"Exo 2";src:url(data:font/woff2;base64,${fs.readFileSync(process.env.EXO2).toString("base64")});font-weight:100 900}`
  : `@import url("https://fonts.googleapis.com/css2?family=Exo+2:wght@400;600;700&display=block");`;

async function picture(file: string, width: number, background = "#ffffff", trim = true) {
  const flat = await sharp(path.join(PUBLIC, file)).flatten({ background }).toBuffer();
  // Pack photos have wide empty margins; the cover photo has none to cut.
  const image = trim ? sharp(await sharp(flat).trim({ background, threshold: 12 }).toBuffer()) : sharp(flat);
  const data = await image.resize({ width, withoutEnlargement: true }).jpeg({ quality: 84 }).toBuffer();
  return `data:image/jpeg;base64,${data.toString("base64")}`;
}

const CONTACTS = `UAE: ${phones.sales.label} (phone and WhatsApp). Export: ${phones.export.label} (WhatsApp, ${phones.export.contact}). ${email}. thebasebev.com`;

const STYLE = `${font}
*{box-sizing:border-box}body{margin:0;color:#111;font:400 10.5pt/1.45 "Exo 2",sans-serif}
h1,h2,p,table,dl,dd{margin:0}h1{font-size:23pt;line-height:1.1;font-weight:700}h2{font-size:13pt;line-height:1.2;font-weight:700}
.page{position:relative;width:210mm;height:297mm;padding:16mm 18mm 26mm;overflow:hidden;break-after:page}
.page:last-child{break-after:auto}.logo svg{display:block;width:16mm;height:auto}
.foot{position:absolute;inset:auto 18mm 11mm;color:#4b4340;font-size:8.5pt}
table{width:100%;border-collapse:collapse}th,td{padding:1.6mm 0;text-align:start;vertical-align:top;font-weight:400}thead th{color:#4b4340;font-size:9pt}td.n,th.n{text-align:end}`;

function specPage(page: SkuPage, photo: string | null) {
  const { content } = page;
  const grams = content.numbers.dose?.match(/^[\d.]+ ?g/)?.[0];
  const perServing = content.nutrition?.some((row) => row.perServing);
  const rows = (items: [string, string | null | undefined][]) => items.filter(([, value]) => value).map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value!)}</dd></div>`).join("");
  const pack = content.packaging;
  return `<section class="page spec"><div class="top"><div><div class="logo">${logo}</div><p class="kind">Product specification</p><h1>${esc(content.name)}</h1><p class="code">SKU ${content.sku}. ${esc(content.lineName)}, ${esc(content.pack)}. Made in the UAE.</p></div>${photo ? `<img src="${photo}" alt="">` : ""}</div>
<div class="wide"><h2>Ingredients</h2><p>${esc(content.ingredients!)}</p></div>
<div class="wide"><h2>Allergens</h2><p><strong>${esc(content.allergens!)}</strong></p></div>
<div class="two">${content.nutrition ? `<div><h2>Nutrition</h2><table><thead><tr><th></th><th class="n">Per 100 g</th>${perServing ? `<th class="n">Per ${grams} of base</th>` : ""}</tr></thead><tbody>${content.nutrition!.map((row) => `<tr><td>${row.label}</td><td class="n">${row.per100g}</td>${perServing ? `<td class="n">${row.perServing}</td>` : ""}</tr>`).join("")}</tbody></table>${perServing ? `<p class="note">Milk or water in the drink is not counted.</p>` : ""}</div>` : ""}
<div><h2>Use</h2><dl>${rows([["Dose", content.numbers.dose], ["Yield", content.numbers.cupsPerPack && `${content.numbers.cupsPerPack} from one pack`], ["Time", content.numbers.prepTime]])}</dl>
<h2>Storage</h2><dl>${rows([["Shelf life", content.numbers.shelfLife], ["Keep", content.storage]])}</dl></div></div>
${pack.unitsPerCarton ? `<div class="wide"><h2>Packing</h2><p>${pack.unitsPerCarton} packs in a carton, ${pack.cartonSize}, ${pack.cartonWeight} gross. Pallet: ${pack.pallet}.</p></div>` : ""}
<div class="wide"><h2>Certificates</h2><p>The factory is certified to ${SITE_FACTS.certificates.join(", ")}. We send the certificates on request.</p></div>
<p class="foot">${SITE_FACTS.legalName}. ${CONTACTS}<br>Data from our R&amp;D lab, December 2026. A recipe can change, so check the label on the pack you receive.</p></section>`;
}

const SPEC_STYLE = `.spec{display:flex;flex-direction:column;gap:6.5mm}.top{display:flex;justify-content:space-between;gap:10mm}.top img{width:46mm;height:52mm;object-fit:contain}
.kind{margin-top:8mm;color:#4b4340}.code{margin-top:2.5mm;color:#4b4340}.wide h2,.two h2{margin-bottom:1.8mm}.two{display:grid;grid-template-columns:96mm 1fr;gap:12mm}
dl+h2{margin-top:5mm}dl>div{margin-bottom:2mm}dt{color:#4b4340;font-size:9pt}td{padding:1.1mm 0}.note{margin-top:2mm;color:#4b4340;font-size:9pt}`;

const CATALOGUE_STYLE = `.cover{display:flex;flex-direction:column;padding:0}.cover img{display:block;width:210mm;height:150mm;object-fit:cover}.cover>div{padding:14mm 18mm}.cover .logo svg{width:20mm}
.cover h1{margin-top:9mm;font-size:32pt}.cover p{max-width:150mm;margin-top:5mm;font-size:12pt}
.lines{display:flex;flex-direction:column;gap:10mm}.line{display:grid;grid-template-columns:52mm 1fr;gap:9mm;break-inside:avoid}.art{display:grid;place-items:center;height:62mm;border-radius:6mm}.art img{max-width:42mm;max-height:54mm;object-fit:contain}
.line h2{font-size:17pt}.line>div>p{margin:1.5mm 0 3mm;color:#4b4340}.line td,.line th{padding:.85mm 3mm .85mm 0;font-size:9.2pt}.line td:not(:first-child),.line th{white-space:nowrap}
.end{display:flex;flex-direction:column;gap:7mm}.end h1{margin-top:10mm}.end p{max-width:150mm}.end h2{margin-bottom:1.5mm}`;

// First page of a line file: what a buyer copies into the supplier card.
function supplierPage(pages: readonly SkuPage[]) {
  const { content: first } = pages[0]!;
  const facts: [string, string][] = [
    ["Company", SITE_FACTS.legalName],
    ["Factory", `Own factory in the UAE, ${SITE_FACTS.annualProductionValue} a year`],
    ["Certificates", `${SITE_FACTS.certificates.join(", ")}. We send current copies on request`],
    ["Order", `${SITE_FACTS.minimumOrder}. ${SITE_FACTS.stockDelivery}. ${SITE_FACTS.leadTime} for large orders`],
    ["Showroom", `${showroom.area}, Dubai. ${showroom.hours}`],
  ];
  const cell = (value: string | null | undefined) => `<td>${esc(value ?? "")}</td>`;
  return `<section class="page supplier"><div class="logo">${logo}</div><p class="kind">File for purchasing and quality</p><h1>${esc(first.lineName)}</h1>
<dl>${facts.map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>
<h2>Products in this file</h2><table><thead><tr><th>Product</th><th>Code</th><th>Pack</th><th>In a carton</th><th>Shelf life</th><th>Allergens</th></tr></thead><tbody>${pages.map(({ content }) => `<tr>${cell(content.flavour)}${cell(content.sku)}${cell(content.pack)}${cell(content.packaging.unitsPerCarton ? String(content.packaging.unitsPerCarton) : null)}${cell(content.numbers.shelfLife)}${cell(content.allergens)}</tr>`).join("")}</tbody></table>
<p class="foot">${SITE_FACTS.legalName}. ${CONTACTS}<br>December 2026. The next pages are the specifications, one product on a page.</p></section>`;
}

const SUPPLIER_STYLE = `.supplier h1{margin-top:2mm;font-size:28pt}.supplier dl{margin:9mm 0 10mm}.supplier dl>div{display:grid;grid-template-columns:32mm 1fr;margin-bottom:2.2mm}.supplier dt{font-size:10.5pt}.supplier h2{margin-bottom:3mm}.supplier td,.supplier th{padding:1.1mm 4mm 1.1mm 0;font-size:9pt}.supplier td:not(:last-child):not(:first-child){white-space:nowrap}`;

const LINE_ORDER = ["chocolate", "matcha", "chai-latte", "raf-coffee", "cream-latte", "tea", "frappe", "milkshake", "iced-tea", "cordial", "topping", "sugar-syrup", "sugar-free", "garnish", "jam", "puree", "sauce", "vending", "at-home"];

const LEADS: Readonly<Record<string, string>> = {
  puree: "Fruit purées in bottles for smoothies, lemonades and cocktails. Price on request.",
  sauce: "Sauces for coffee, cold drinks and desserts. Made in Italy. Price on request.",
  "at-home": "Small packs for a retail shelf or for the guest to take home.",
};

async function cataloguePages() {
  const blocks: { html: string; height: number }[] = [];
  for (const line of LINE_ORDER) {
    const all = SKU_PAGES.filter((page) => page.content.line === line);
    const skus = all.filter((page) => page.sellable);
    const listed = skus.length ? skus : all;
    if (!listed.length) continue;
    const first = listed[0]!.content;
    const own = listed.find((page) => page.gallery[0].src)?.gallery[0].src;
    const onWhite = /puree|sauce|at-home/.test(line);
    const color = onWhite ? "#ffffff" : GROUND;
    const file = onWhite && own ? own : `/images/pack-${line}.webp`;
    const photo = await picture(file, 420, color);
    const clean = (value: string) => esc(value.replace(/\s*\b\d+(?:\.\d+)?\s?(?:g|ml|L)$/, "").replace(/ \d+ × 1 g$/, ""));
    const lead = LINE_PAGES[line]?.lead ?? LEADS[line] ?? "";
    const columns = ([["Flavour", (sku) => clean(sku.flavour)], ["Code", (sku) => sku.sku ?? ""], ["Pack", (sku) => esc(sku.pack)], ["One pack makes", (sku) => esc(sku.numbers.cupsPerPack ?? "")]] as [string, (sku: SkuPage["content"]) => string][])
      .filter(([, value]) => listed.some(({ content }) => value(content)));
    blocks.push({
      height: Math.max(62, 24 + listed.length * 6.1),
      html: `<div class="line"><div class="art" style="background:${color}"><img src="${photo}" alt=""></div><div><h2>${esc(first.lineName)}</h2><p>${esc(lead)}</p><table><thead><tr>${columns.map(([label]) => `<th>${label}</th>`).join("")}</tr></thead><tbody>${listed.map(({ content }) => `<tr>${columns.map(([, value]) => `<td>${value(content)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>`,
    });
  }
  const pages: string[] = [];
  let current: string[] = [];
  let used = 0;
  const flush = () => { if (current.length) pages.push(`<section class="page lines">${current.join("")}<p class="foot">${CONTACTS}</p></section>`); current = []; used = 0; };
  for (const block of blocks) {
    if (used + block.height + (current.length ? 10 : 0) > 252) flush();
    used += block.height + (current.length ? 10 : 0);
    current.push(block.html);
  }
  flush();
  const cover = `<section class="page cover"><img src="${await picture("/images/hero/own.webp", 1500, "#ffffff", false)}" alt=""><div><div class="logo">${logo}</div><h1>Product catalogue</h1><p>Drink ingredients for cafés, hotels, chains and distributors. Made in our own factory in the UAE.</p><p>These are the products you can order now, December 2026. We make other flavours to order, ${SITE_FACTS.flavoursLabel} in total.</p></div></section>`;
  const end = `<section class="page end"><h1>How to order</h1><div><h2>UAE</h2><p>${SITE_FACTS.minimumOrder} at thebasebev.com or by WhatsApp ${phones.sales.label}. ${SITE_FACTS.stockDelivery}.</p></div><div><h2>Other countries</h2><p>WhatsApp ${phones.export.label} (${phones.export.contact}). A pallet holds ${SITE_FACTS.pallet.cartons} cartons, ${(SITE_FACTS.pallet.cartons * SITE_FACTS.pallet.pouchesPerCarton).toLocaleString("en-US")} packs of 500 g.</p></div><div><h2>Your own flavour or pack</h2><p>Our base in your pack: from 300 pouches per flavour. A new flavour made only for you: from 500 kg. Launch from 15 days after you approve the sample.</p></div><div><h2>Free samples</h2><p>Tell us your drinks and we send the bases with recipe cards: thebasebev.com/ae/request-samples</p></div><div><h2>Taste before you buy</h2><p>Showroom in ${showroom.area}, Dubai. ${showroom.hours}.</p></div><div><h2>Documents</h2><p>Factory certificates: ${SITE_FACTS.certificates.join(", ")}. Product specifications are on the product pages at thebasebev.com.</p></div><p class="foot">${SITE_FACTS.legalName}. ${CONTACTS}</p></section>`;
  return `${cover}${pages.join("")}${end}`;
}

async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROME });
  const tab = await browser.newPage();
  const print = async (title: string, style: string, body: string, file: string) => {
    await tab.setContent(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${STYLE}${style}</style></head><body>${body}</body></html>`, { waitUntil: "load" });
    await tab.evaluate(() => document.fonts.ready);
    const overflow = await tab.evaluate(() => [...document.querySelectorAll<HTMLElement>(".page")].filter((page) => {
      const foot = page.querySelector(".foot")?.getBoundingClientRect().top ?? page.getBoundingClientRect().bottom;
      return [...page.children].some((child) => !child.classList.contains("foot") && child.getBoundingClientRect().bottom > foot - 6);
    }).length);
    if (overflow) throw new Error(`${file}: text runs into the footer`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    await tab.pdf({ path: file, format: "A4", printBackground: true, preferCSSPageSize: false, tagged: true });
  };

  // `specSheet` on the page is empty until the file exists, so the wanted path comes from the content.
  const specs = SKU_PAGES.filter((page) => page.content.specSheet);
  const sheets = new Map<SkuPage, string>();
  for (const page of specs) {
    const { content } = page;
    const photo = await picture(page.gallery[0].src ?? `/images/pack-${content.line}.webp`, 420);
    const sheet = specPage(page, page.gallery[0].src ? photo : null);
    sheets.set(page, sheet);
    await print(`${content.name}, product specification`, SPEC_STYLE, sheet, path.join(PUBLIC, content.specSheet!));
  }
  const lines = [...Map.groupBy(specs, (page) => page.content.line)].filter(([, pages]) => pages.length > 1);
  for (const [line, pages] of lines) {
    await print(`${pages[0]!.content.lineName}, file for purchasing`, SPEC_STYLE + SUPPLIER_STYLE, supplierPage(pages) + pages.map((page) => sheets.get(page)).join(""), path.join(PUBLIC, linePackFile(line)));
  }
  await print("The Base product catalogue", CATALOGUE_STYLE, await cataloguePages(), path.join(PUBLIC, "files/the-base-catalogue.pdf"));
  await browser.close();
  console.log(`${specs.length} specifications, ${lines.length} line files and the catalogue are in public/files`);
}

main().catch((error) => { console.error(error); process.exit(1); });
