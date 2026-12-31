// Single source of company facts for the site. Change a number here, not in
// components. Anything not confirmed by the company stays out of this file.

import { UAE_DELIVERY_FEE_LABEL, UAE_FREE_DELIVERY_FROM_LABEL } from "@/lib/uae-terms";
export const SITE_FACTS = {
  brand: "The Base",
  legalName: "The Base Beverage LLC",
  positioning: "Beverage ingredients manufacturer in the UAE",

  flavours: 600,
  flavoursLabel: "600+ flavours",
  productLines: 24,
  productLinesLabel: "24 product lines",
  pointsOfSale: 5000,
  pointsOfSaleLabel: "5000+ points of sale",
  countries: 26,
  countriesLabel: "26 countries",
  // Countries with a distributor. Use only in distributor context.
  distributorCountries: 17,
  distributorCountriesLabel: "distributors in 17 countries",
  // Owner's call 31 Dec 2026: any country, small orders by air, larger ones on a mixed pallet.
  worldwide: "We ship worldwide from the UAE, by air or on a mixed pallet",

  // Catalogue products: no minimum. Under the client's brand the minimum depends on the pack (PACKS on /private-labeling),
  // the same for our base and for a new flavour: 300 doypacks of 500 g are 150 kg.
  minimumOrder: "Order from one pack",
  newProductMinimum: "Minimum order from 300 doypacks per flavour, about 150 kg in 500 g packs",
  newProductMinimumShort: "From 300 doypacks per flavour",
  // The one answer to "What is the minimum order?" on every page. Edit it here, never in a page.
  minimumOrderFaq: {
    q: "What is the minimum order?",
    a: "Catalogue products ship from one pack. Under your brand, our base or a new flavour: from 300 doypacks per flavour with your sticker (about 150 kg in 500 g packs), 20,000 sachets, 500 to 3,000 tins or 100 kg of sticks.",
  },
  annualProduction: "3,000 tons annual production",
  annualProductionValue: "3,000 tons",
  // The 15 days are production. They start when the client approves the sample, not when the brief arrives.
  launchTime: "Production from 15 days after you approve the sample",
  // 500 g pouches: 20 in a carton, 10.85 kg with the box, 54 cartons on a pallet.
  pallet: { cartons: 54, pouchesPerCarton: 20, cartonKg: 10.85 },
  leadTime: "Lead time from 15 days",
  // Stocked packs ship next day; the 15 days are production, and printing both
  // beside each other told a buyer to expect a fortnight for something checkout
  // promises tomorrow.
  stockDelivery: "Next-day UAE delivery, Monday to Saturday",
  factory: "Own factory in the UAE",
  certificates: ["HACCP", "ISO 22000", "Halal", "BRCGS"] as const,
  certificatesLine: "Halal, HACCP, ISO 22000 and BRCGS certified",
  // UAE online shop, owner's call 26 Dec 2026.
  returns: "Return any unopened pack within 14 days",

  phones: {
    sales: { label: "+971 52 966 0133", e164: "+971529660133", digits: "971529660133" },
    export: { label: "+971 58 607 1080", e164: "+971586071080", digits: "971586071080", contact: "Gaukhar" },
    office: { label: "+971 4 280 0375", e164: "+97142800375", digits: "97142800375" },
  },
  whatsapp: { digits: "971529660133", href: "https://wa.me/971529660133" },
  exportWhatsapp: { digits: "971586071080", href: "https://wa.me/971586071080" },
  email: "sales@thebasebev.com",

  // One delivery text for the whole site (shop, product pages, FAQ).
  delivery: {
    timing: "Orders placed on weekdays are delivered the next day. Weekend orders are delivered in 1 to 2 days.",
    uae: `UAE delivery ${UAE_DELIVERY_FEE_LABEL}, free on product orders from ${UAE_FREE_DELIVERY_FROM_LABEL}. Orders placed on weekdays are delivered the next day, weekend orders in 1 to 2 days.`,
  },

  showroom: {
    address: "Al Quoz Industrial Area 2, Dubai, UAE",
    area: "Al Quoz Industrial Area 2",
    city: "Dubai",
    country: "United Arab Emirates",
    hours: "Mon to Sat 9:00 to 18:00, Sunday closed",
    // The same hours as a phrase, for running text: "... showroom, Monday to Saturday, 9:00 to 18:00."
    hoursSentence: "Monday to Saturday, 9:00 to 18:00",
    directions: "https://maps.app.goo.gl/Yyp9hxTtiFChTNt3A",
    openingHours: ["Mo-Sa 09:00-18:00"],
  },
} as const;
