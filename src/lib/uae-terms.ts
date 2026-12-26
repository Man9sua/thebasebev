// One home for the UAE commercial terms. The delivery fee, the free-delivery
// threshold and the VAT rate were each written out in prose in several files as
// well as living in the pricing config, so raising the threshold would have left
// some pages promising the old one.

export const UAE_DELIVERY_FEE_FILS = 3000;
// Free delivery from AED 200 of products as the customer sees them, with VAT (26 Dec 2026, owner's call,
// in line with BevArabia at AED 200 and Nespresso at AED 160). The cart compares products before VAT,
// so the same line is also kept as its pre-VAT amount: AED 190.48, which is AED 200.00 with 5% VAT.
export const UAE_FREE_DELIVERY_FROM_FILS = 20_000;
export const UAE_VAT_RATE_BPS = 500;
export const UAE_FREE_DELIVERY_FROM_NET_FILS = Math.ceil((UAE_FREE_DELIVERY_FROM_FILS * 10_000) / (10_000 + UAE_VAT_RATE_BPS));

const aed = (fils: number) => `AED ${(fils / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export const UAE_DELIVERY_FEE_LABEL = aed(UAE_DELIVERY_FEE_FILS);
export const UAE_FREE_DELIVERY_FROM_LABEL = aed(UAE_FREE_DELIVERY_FROM_FILS);
export const UAE_VAT_RATE_LABEL = `${UAE_VAT_RATE_BPS / 100}%`;

// What the fee and the threshold come to as a sentence, for page copy and FAQs.
export const UAE_DELIVERY_TERMS = `UAE delivery ${UAE_DELIVERY_FEE_LABEL}, free from ${UAE_FREE_DELIVERY_FROM_LABEL}`;

// The multiplier a price carries when VAT is included: 1.05 at 5%.
export const UAE_VAT_MULTIPLIER = 1 + UAE_VAT_RATE_BPS / 10_000;
