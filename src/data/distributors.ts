// Distributors by market for the finder page, from Odoo sales partners the owner confirmed on 31 Dec 2026.
// Shown on /find-your-distributor only. Enquiries from these markets still reach our Dubai desk;
// a market whose leads go to the distributor is set in src/lib/market-contacts.ts and built as its own site.
// A personal webmail is never published: those partners show our email instead.
import { marketContacts } from "@/lib/market-contacts";

export type Distributor = { company: string; city: string; address: string | null; phone: string | null; email: string | null; website: string | null };

const saudi = marketContacts("SA");

export const DISTRIBUTORS: Readonly<Record<string, Distributor>> = {
  SA: { company: saudi.company!, city: saudi.city!, address: saudi.address, phone: saudi.phone.label, email: saudi.email, website: null },
  QA: { company: "Beanology Coffee Curators and Trading QFZ LLC", city: "Doha", address: "Street 15, Building 22, Doha", phone: "+974 5589 1850", email: "beanology-coffee@thebasebev.com", website: "https://beanology-coffee.com" },
  OM: { company: "Blue Ocean for Leading Business", city: "Al Seeb", address: "Al Hail Al Janubiyya Street, Al Seeb", phone: "+968 9887 2846", email: "blueocean@thebasebev.com", website: null },
  KW: { company: "Saleh and Almehaidi Company for Import and Export", city: "Salmiya", address: "Salim Al Mubarak Street, Block 2, Salmiya", phone: "+965 6665 1236", email: "salahalmahidi@thebasebev.com", website: "https://almhidi.com" },
  BH: { company: "Bahrain Coffee Brewers Company WLL", city: "Manama", address: "Building 257, Block 317, Street 1704, Manama", phone: "+973 3604 9009", email: "abdulla@coralland.net", website: null },
  KG: { company: "Jan Sound Inc LLC", city: "Kant", address: "Kant 1st District, No 19/1", phone: "+996 703 335 533", email: null, website: null },
  UZ: { company: "Razakov Abdulaziz", city: "Tashkent", address: null, phone: null, email: "razakov@thebasebev.com", website: null },
  LB: { company: "DSG Group SARL", city: "Al Ghazieh", address: "Zahrani, Al Ghazieh", phone: "+961 71 776 775", email: "deeb@dsggrouplb.com", website: null },
  IQ: { company: "Lasco Company", city: "Erbil", address: "Asia Group Building 60, Erbil", phone: "+964 770 152 5130", email: null, website: null },
  JO: { company: "Tree of Life for Food", city: "Al Fuhais", address: "Building 10, Prince Faisal Street, Al Fuhais", phone: "+962 7 9772 8280", email: "alaa@treeoflife.me", website: "https://www.treeoflife.me" },
};

export const digits = (phone: string) => phone.replace(/\D/g, "");
