import fs from "node:fs";
import path from "node:path";

export type Partner = { name: string; slug: string };

// Clients in the "Trusted by" strip on the home page: the large brands only, in the order shown.
// The smaller cafés and roasters keep their logo files in public/images/partners/ for later use.
// Chains from the Bidfood list (KFC, Starbucks, PAUL and others) are not added until they buy from us.
const CLIENTS: Partner[] = [
  { name: "Marriott Hotels", slug: "marriott" },
  { name: "Barn's", slug: "barns" },
  { name: "Caribou Coffee", slug: "caribou" },
  { name: "Cinnabon", slug: "cinnabon" },
  { name: "Dodo Pizza", slug: "dodo-pizza" },
  { name: "Cold Stone Creamery", slug: "cold-stone" },
  { name: "Emarat", slug: "emarat" },
  { name: "Crowne Plaza", slug: "crowne-plaza" },
  { name: "Lagardère Travel Retail", slug: "lagardere" },
  { name: "Half Million", slug: "half-million" },
  { name: "Coffee Like", slug: "coffee-like" },
  { name: "Shokoladnitsa", slug: "shokoladnitsa" },
  { name: "Jones the Grocer", slug: "jones-the-grocer" },
  { name: "Zebra Coffee", slug: "zebra-coffee" },
  { name: "Bishkek Petroleum", slug: "bishkek-petroleum" },
  { name: "Partner Neft", slug: "partner-neft" },
];

export const partnerLogo = (slug: string) => `/images/partners/${slug}.webp`;

// A client is shown only when its logo is in public/images/partners/, so a missing file never leaves an empty tile.
const DIR = path.join(process.cwd(), "public", "images", "partners");
const onDisk = new Set(fs.existsSync(DIR) ? fs.readdirSync(DIR) : []);

export const PARTNERS: readonly Partner[] = CLIENTS.filter((client) => onDisk.has(`${client.slug}.webp`));
