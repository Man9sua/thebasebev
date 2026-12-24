import fs from "node:fs";
import path from "node:path";

export type Partner = { name: string; slug: string; country: string };

// Clients in the "Trusted by" strip on the home page. The order here is the order on the site.
// To remove a client, delete its line. Chains from the Bidfood list are not added until they buy from us.
const CLIENTS: Partner[] = [
  { name: "Marriott Hotels", slug: "marriott", country: "UAE" },
  { name: "Emarat", slug: "emarat", country: "UAE" },
  { name: "Crowne Plaza", slug: "crowne-plaza", country: "UAE" },
  { name: "Lagardère Travel Retail", slug: "lagardere", country: "UAE" },
  { name: "Jones the Grocer", slug: "jones-the-grocer", country: "UAE" },
  { name: "Zebra Coffee", slug: "zebra-coffee", country: "Kazakhstan" },
  { name: "Half Million", slug: "half-million", country: "Saudi Arabia" },
  { name: "Coffee Like", slug: "coffee-like", country: "Russia" },
  { name: "Beanology Coffee Curators", slug: "beanology", country: "Qatar" },
  { name: "Navat Tea House", slug: "navat", country: "UAE" },
  { name: "La Marquise International", slug: "la-marquise", country: "UAE" },
  { name: "Sail Speciality Coffee", slug: "sail", country: "UAE" },
  { name: "Bocasu Specialty Coffee", slug: "bocasu", country: "UAE" },
  { name: "Project Sikka", slug: "sikka", country: "UAE" },
  { name: "Omni Coffee Roasters", slug: "omni", country: "UAE" },
  { name: "Sora Specialty Coffee", slug: "sora", country: "UAE" },
  { name: "Noiro Cafe", slug: "noiro", country: "UAE" },
  { name: "Fork and Founders", slug: "fork-founders", country: "UAE" },
  { name: "H3 Lab", slug: "h3-lab", country: "UAE" },
];

export const partnerLogo = (slug: string) => `/images/partners/${slug}.webp`;

// A client is shown only when its logo is in public/images/partners/, so a missing file never leaves an empty tile.
const DIR = path.join(process.cwd(), "public", "images", "partners");
const onDisk = new Set(fs.existsSync(DIR) ? fs.readdirSync(DIR) : []);

export const PARTNERS: readonly Partner[] = CLIENTS.filter((client) => onDisk.has(`${client.slug}.webp`));
