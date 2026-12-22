/**
 * Showing prices in dollars without charging in them.
 *
 * Everything we sell online is priced and charged in dirhams. An exporter
 * reading the shop wants a number they can compare, so the browsing pages can
 * display the same price in USD. Payment stays in AED, and the cart says so,
 * because a visitor who reads dollars and finds dirhams on their statement was
 * misled even if the amount was right.
 *
 * The dirham has been pegged to the dollar at 3.6725 since 1997, so this is a
 * constant, not a rate to fetch. No feed, nothing to go stale, and the two
 * numbers never disagree.
 */
export const AED_PER_USD = 3.6725;

export const DISPLAY_CURRENCIES = ["AED", "USD"] as const;
export type DisplayCurrency = (typeof DISPLAY_CURRENCIES)[number];

export const CURRENCY_COOKIE = "tb_currency";
const ONE_YEAR = 60 * 60 * 24 * 365;

const formatters: Record<DisplayCurrency, Intl.NumberFormat> = {
  AED: new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    currencyDisplay: "code",
  }),
  USD: new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    currencyDisplay: "code",
  }),
};

export function isDisplayCurrency(value: unknown): value is DisplayCurrency {
  return typeof value === "string" && (DISPLAY_CURRENCIES as readonly string[]).includes(value);
}

/** Format an amount held in AED fils, in the currency the visitor chose. */
export function formatDisplayMoney(minorAed: number, currency: DisplayCurrency = "AED"): string {
  const aed = minorAed / 100;
  return currency === "USD"
    ? formatters.USD.format(aed / AED_PER_USD)
    : formatters.AED.format(aed);
}

export function readDisplayCurrency(): DisplayCurrency {
  if (typeof document === "undefined") return "AED";
  const match = document.cookie.match(new RegExp(`(?:^|; )${CURRENCY_COOKIE}=([^;]*)`));
  const value = match?.[1];
  return isDisplayCurrency(value) ? value : "AED";
}

export function saveDisplayCurrency(currency: DisplayCurrency) {
  if (!isDisplayCurrency(currency) || typeof document === "undefined") return;
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${CURRENCY_COOKIE}=${currency}; Max-Age=${ONE_YEAR}; Path=/; SameSite=Lax${secure}`;
}
