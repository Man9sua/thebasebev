import fs from "node:fs";
import path from "node:path";

export type Partner = { name: string; slug: string };
export type ShownPartner = Partner & { width: number; height: number };

// Clients in the logo strip on the home page: the large brands only, best known first.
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

/** Pixel size of a WebP file, read from its header (lossy VP8, lossless VP8L or extended VP8X). */
function webpSize(file: string): { width: number; height: number } {
  const b = fs.readFileSync(file);
  const kind = b.toString("ascii", 12, 16);
  if (kind === "VP8X") return { width: 1 + b.readUIntLE(24, 3), height: 1 + b.readUIntLE(27, 3) };
  if (kind === "VP8L") { const bits = b.readUInt32LE(21); return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) }; }
  return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
}

// Each logo gets about the same area inside a 160 x 48 box, so a square mark does not look
// three times smaller than a long wordmark.
const BOX = { width: 160, height: 48 };
const AREA = 4800;

function displaySize({ width, height }: { width: number; height: number }) {
  const ratio = width / height;
  const h = Math.min(BOX.height, Math.sqrt(AREA / ratio), BOX.width / ratio);
  return { width: Math.round(h * ratio), height: Math.round(h) };
}

export const PARTNERS: readonly ShownPartner[] = CLIENTS
  .filter((client) => onDisk.has(`${client.slug}.webp`))
  .map((client) => ({ ...client, ...displaySize(webpSize(path.join(DIR, `${client.slug}.webp`))) }));
