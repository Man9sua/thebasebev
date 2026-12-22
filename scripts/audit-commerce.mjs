import { chromium } from "@playwright/test";
import { mockAnalyticsCollection } from "./mock-analytics-collection.mjs";

const ODOO_ORIGIN = "https://odoo.";

const baseUrl = (process.argv[2] ?? "http://127.0.0.1:3000").replace(/\/$/, "");
const baseOrigin = new URL(baseUrl).origin;
// No Chrome at a Windows path on a Linux runner: without CHROME_PATH, use the
// chromium Playwright installs.
const chromePath = process.env.CHROME_PATH;
const failures = [];
const blockedMutations = [];
let leadAttempts = 0;
let checkoutAttempts = 0;

function check(condition, message) {
  if (!condition) failures.push(message);
}

async function openShop(page, country = "AE") {
  await page.goto(`${baseUrl}/${country.toLowerCase()}/shop`, { waitUntil: "load" });
  await page.locator("[data-shop-product]").first().waitFor();
  const cookies = page.getByRole("region", { name: "Cookies", exact: true });
  if (await cookies.isVisible()) await cookies.getByRole("button", { name: "Reject", exact: true }).click();
  await page.locator(`header [data-cart-control][aria-label^="Cart"]`).waitFor();
}

async function openPicker(page, slug) {
  await page.locator(`[data-shop-choose="${slug}"]`).click();
  const picker = page.locator(`[data-shop-picker="${slug}"]`);
  await picker.getByRole("dialog").waitFor();
  return picker;
}

async function closePicker(page, picker) {
  await picker.getByRole("button", { name: "Close flavour picker", exact: true }).click();
  await picker.waitFor({ state: "detached" });
}

async function openBasket(page, kind) {
  const shopUrl = page.url();
  await page.locator("header [data-cart-control]").click();
  const basket = page.locator(`[data-shop-drawer="${kind}"]`);
  await basket.getByRole("dialog").waitFor();
  check(page.url() === shopUrl, "Shop: the header opens the basket without navigating");
  return basket;
}

async function shopBaskets(page) {
  await openShop(page);
  for (const [slug, selections] of [
    ["milkshake", [["Vanilla", 100], ["Banana", 1]]],
    ["matcha", [["Classic", 1]]],
  ]) {
    await page.locator(`[data-shop-product="${slug}"] h2 a`).click();
    const hero = page.locator("[data-product-shop-hero]");
    for (const [flavour, quantity] of selections) {
      await hero.getByRole("button", { name: flavour, exact: true }).click();
      await hero.getByRole("spinbutton").fill(String(quantity));
      await hero.getByRole("spinbutton").press("Enter");
      await hero.locator("[data-cart-add]").click();
      await hero.getByText("Doypack added to cart successfully").waitFor();
    }
    await openShop(page);
  }

  let basket = await openBasket(page, "products");
  check(await basket.locator("[data-shop-cart-line]").count() === 3, "Shop: two Milkshake flavours and Matcha remain separate lines");
  const vanillaLine = basket.locator('[data-shop-cart-line="milkshake::Vanilla"]');
  const quantity = vanillaLine.getByRole("spinbutton");
  check(await quantity.inputValue() === "100", "Shop: a typed flavour quantity reaches the cart");
  await quantity.fill("2");
  await vanillaLine.getByRole("button", { name: "Add one Vanilla Milkshake", exact: true }).click();
  check(await quantity.inputValue() === "3", "Shop: basket quantity increases independently");
  await vanillaLine.getByRole("button", { name: "Remove one Vanilla Milkshake", exact: true }).click();
  check(await quantity.inputValue() === "2", "Shop: basket quantity decreases independently");
  await page.reload({ waitUntil: "load" });
  basket = await openBasket(page, "products");
  check(await basket.locator("[data-shop-cart-line]").count() === 3, "Shop: all selected flavour lines survive reload");
  check(await quantity.inputValue() === "2", "Shop: quantity survives reload");
  for (const line of ["milkshake::Banana", "matcha::Classic"]) {
    check(await basket.locator(`[data-shop-cart-line="${line}"]`).count() === 1, `Shop: ${line} survives reload`);
  }
  const checkout = basket.getByRole("link", { name: "Checkout", exact: true });
  const destination = new URL(await checkout.getAttribute("href"), baseUrl);
  check(destination.origin === new URL(baseUrl).origin && destination.pathname === "/checkout"
    && destination.searchParams.get("country") === "AE" && !destination.searchParams.has("kind"),
  "Shop: paid checkout stays on this site with the selected country");
  const configResponse = page.waitForResponse(response => new URL(response.url()).pathname === "/api/checkout/stripe/config" && response.request().method() === "GET");
  await checkout.click();
  const paymentConfig = (await (await configResponse).json()).payment;
  await page.getByRole("heading", { name: "Checkout", exact: true }).waitFor();
  const basketLines = page.getByRole("region", { name: "Items in your order", exact: true });
  for (const flavor of ["Vanilla", "Banana", "Classic"]) {
    check(await basketLines.getByText(flavor, { exact: true }).isVisible(), `Checkout: ${flavor} was retained`);
  }
  const payButton = page.getByRole("button", { name: "Continue to secure payment", exact: true });
  check(await payButton.isVisible(), "Checkout: mapped UAE goods offer secure payment");
  const staging = new URL(baseUrl).hostname === "the-base-staging.mansua.workers.dev";
  check(staging ? paymentConfig.mode === "test" : ["test", "live"].includes(paymentConfig.mode),
    "Checkout: server reports a valid payment mode and staging uses Test mode");
  if (new URL(baseUrl).protocol === "https:") {
    if (paymentConfig.ready === true) await payButton.click({ trial: true });
    check(paymentConfig.ready === true && await payButton.isEnabled(), "Deployed checkout: receiver and mode configuration are ready");
  }
  const paidBasket = await page.evaluate(() => localStorage.getItem("thebase:cart:v2"));

  await openShop(page, "SA");
  check(await page.locator("[data-shop-choose]").count() === 0, "Outside UAE the store has no sample order buttons");
  check(await page.evaluate(() => localStorage.getItem("thebase:cart:v2")) === paidBasket, "Changing market preserves the paid basket");
  await openShop(page);
  await page.evaluate(() => {
    localStorage.setItem("thebase:cart:v2", JSON.stringify([{ slug: "milkshake", flavor: "Vanilla", quantity: 17 }]));
    localStorage.setItem("thebase:sample-cart:v1", JSON.stringify([{ slug: "milkshake", flavor: "Vanilla", quantity: 1 }]));
  });
  await page.reload({ waitUntil: "load" });
  basket = await openBasket(page, "products");
  check(await basket.getByText(/^AED\s*531\.30$/, { exact: true }).isVisible(), "Mixed cart: total includes the approved delivery and tax, matching checkout");
  const paidLine = basket.locator('[data-shop-line-kind="products"]');
  await paidLine.getByRole("button", { name: "Add one Vanilla Milkshake", exact: true }).click();
  check(await basket.getByText(/^AED\s*529\.20$/, { exact: true }).isVisible(), "Mixed cart: total updates when goods qualify for free delivery");
  await paidLine.getByRole("button", { name: "Remove one Vanilla Milkshake", exact: true }).click();
  check(await basket.getByText(/^AED\s*531\.30$/, { exact: true }).isVisible(), "Mixed cart: reducing goods below the free-delivery threshold restores the charge");
  await basket.getByRole("link", { name: "Checkout", exact: true }).click();
  const mixedSummary = page.getByRole("complementary", { name: "Your order", exact: true });
  const mixedLines = page.getByRole("region", { name: "Items in your order", exact: true });
  await mixedLines.locator('[data-checkout-line-kind="products"]').waitFor();
  check(await mixedLines.locator('[data-checkout-line-kind="products"]').count() === 1, "Mixed checkout retains the paid pack");
  check(await mixedLines.locator('[data-checkout-line-kind="samples"]').count() === 0, "Stale samples are excluded from checkout");
  check(await mixedSummary.getByText(/^AED\s*531\.30$/, { exact: true }).isVisible(), "Mixed checkout: 476 net goods + 30 delivery + 25.30 VAT = 531.30 AED");
  await mixedLines.locator('[data-checkout-line-kind="products"]').getByRole("button", { name: "Increase Milkshake Vanilla quantity", exact: true }).click();
  check(await mixedSummary.getByText(/^AED\s*529\.20$/, { exact: true }).isVisible(), "Mixed checkout: 504 net goods qualify for free delivery; total is 529.20 AED");
  check(await mixedSummary.getByText(/Weekend orders are delivered in 1–2 days/).isVisible(), "Checkout displays the approved weekday and weekend delivery times");
  const emirate = page.getByRole("combobox", { name: "Emirate", exact: true });
  const suggestedPrices = await page.getByRole("region", { name: "Suggested products" }).locator("[data-shop-price]").allTextContents();
  check(suggestedPrices.length > 0 && suggestedPrices.every(price => price.includes("AED")), "Checkout suggests only ranges with an approved price");
  check(await emirate.inputValue() === "" && await emirate.locator('option:not([disabled])').count() === 7, "Checkout offers all seven emirates with no assumed address");
  await emirate.selectOption("Fujairah");
  const picker = await openPicker(page, "matcha");
  await picker.getByRole("button", { name: "Add one Classic Matcha", exact: true }).click();
  check(await picker.getByRole("button", { name: "Free samples" }).count() === 0, "Checkout suggestions offer paid packs only");
  await closePicker(page, picker);
  check(await mixedLines.locator('[data-checkout-line-kind="products"]').getByRole("heading", {name: "Matcha", exact: true}).isVisible(), "A paid suggestion is added to checkout");
  check(await emirate.inputValue() === "Fujairah", "Adding suggested packs preserves the selected delivery emirate");
  check(checkoutAttempts === 0 && leadAttempts === 0, "Mixed basket editing makes no real request or payment");
}

const browser = await chromium.launch({ ...(chromePath ? { executablePath: chromePath } : {}), headless: true });

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
  await context.route("**/*", (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "POST" && url.origin === baseOrigin && url.pathname === "/cdn-cgi/rum") return route.fulfill({ status: 204, body: "" });
    if (!["GET", "HEAD", "OPTIONS"].includes(request.method())) {
      blockedMutations.push(`${request.method()} ${url.pathname}`);
      return route.abort();
    }
    return route.fallback();
  });
  await mockAnalyticsCollection(context);
  await context.route("**/api/leads", (route) => {
    leadAttempts++;
    return route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ ok: false }) });
  });
  await context.route("**/api/checkout**", (route) => {
    if (route.request().method() === "GET" && new URL(route.request().url()).pathname === "/api/checkout/stripe/config") return route.fallback();
    checkoutAttempts++;
    return route.abort();
  });
  const page = await context.newPage();

  for (const route of ["/shop", "/matcha", "/electrolyte", "/find-your-distributor", "/catalog/tproduct/975474893862-matcha"]) {
    await page.goto(`${baseUrl}${route.includes("/tproduct/") ? route : `/ae${route}`}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(3_500);

    const audit = await page.evaluate(() => {
      const visible = (element) => {
        const style = getComputedStyle(element);
        const rect = element.getBoundingClientRect();
        return style.display !== "none" && style.visibility !== "hidden" && rect.width > 0 && rect.height > 0;
      };
      const label = (element) =>
        (element.textContent ?? element.getAttribute("aria-label") ?? element.getAttribute("title") ?? "")
          .replace(/\s+/g, " ")
          .trim()
          .slice(0, 160);
      const commercePattern = /cart|checkout|basket|order|buy|shop|purchase|add to/i;
      const controls = [...document.querySelectorAll("a, button, input[type=submit], [role=button]")]
        .filter(visible)
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          label: label(element),
          href: element instanceof HTMLAnchorElement ? element.getAttribute("href") : null,
          className: typeof element.className === "string" ? element.className.slice(0, 180) : "",
        }))
        .filter((control) =>
          commercePattern.test(`${control.label} ${control.href ?? ""} ${control.className}`),
        );
      const productData = [...document.querySelectorAll("[data-product-lid], [data-product-gen-uid], [data-product-price], [data-product-name]")]
        .slice(0, 20)
        .map((element) => ({
          tag: element.tagName.toLowerCase(),
          className: typeof element.className === "string" ? element.className.slice(0, 180) : "",
          productLid: element.getAttribute("data-product-lid"),
          productUid: element.getAttribute("data-product-gen-uid"),
          productName: element.getAttribute("data-product-name"),
          productPrice: element.getAttribute("data-product-price"),
        }));
      return {
        title: document.title,
        bodyClasses: document.body.className,
        catalogCards: [...document.querySelectorAll("[data-shop-product]")].map((element) => ({
          name: element.querySelector("h2")?.textContent?.trim() ?? null,
          price: element.querySelector("[data-shop-price]")?.textContent?.trim() === "-" ? "pending" : /AED\s*[\d,.]+/.test(element.textContent ?? "") ? "approved" : null,
          href: element instanceof HTMLAnchorElement ? element.getAttribute("href") : null,
        })),
        controls,
        productData,
        legacyCartNodes: document.querySelectorAll('[class*="t706__cartwin"]').length,
        accountControl: document.querySelector('header a[aria-label="Your account"]')?.getAttribute("href") ?? null,
        nativeCartControl: Boolean(document.querySelector('header [data-cart-control]')),
      };
    });

    console.log(JSON.stringify({ route, ...audit }, null, 2));

    if (!audit.accountControl) failures.push(`${route}: the bar offers no account link`);
    if (audit.accountControl && !audit.accountControl.startsWith(ODOO_ORIGIN)) {
      failures.push(`${route}: the account link points at ${audit.accountControl}`);
    }
    if (!audit.nativeCartControl) failures.push(`${route}: native header basket is missing`);
    if (audit.legacyCartNodes > 0) failures.push(`${route}: legacy Tilda cart is still mounted`);
    if (route === "/shop" && audit.catalogCards.length !== 22) {
      failures.push(`/shop: expected 22 visible catalogue cards, received ${audit.catalogCards.length}`);
    }

    if (route === "/shop") {
      check(await page.locator("[data-shop-choose]").count() === 0, "/shop: cards have no flavour picker button");
      check(audit.catalogCards.filter(card => card.price === "approved").length === 17, "/shop: 17 ranges display approved prices");
      check(audit.catalogCards.filter(card => card.price === "pending").length === 5, "/shop: five ranges without matching source prices remain on request");
      check(!/\bVAT\b/i.test(await page.locator("main").innerText()), "/shop: VAT details are reserved for checkout");
    }

    if (route === "/matcha") {
      check(await page.locator("[data-cart-add]").count() === 1,
        "/matcha: product purchase panel must keep its native add-to-cart control");

      const ownFlavour = page.getByRole("link", { name: "My own Flavour" }).first();
      check(await ownFlavour.getAttribute("href") === "/ae/rnd#rnd-form", "/matcha: custom flavour form link is missing");
      check(await page.getByRole("button", { name: "Request a free sample" }).count() === 0, "/matcha: sample ordering must be closed");

      const distributorHref = await page.getByRole("link", { name: "Find your distributor" }).first().getAttribute("href");
      if (distributorHref !== "/ae/find-your-distributor") {
        failures.push("/matcha: Find your distributor points at " + distributorHref);
      }
    }
  }

  await shopBaskets(page);
  check(blockedMutations.length === 0, `Unexpected mutations blocked: ${blockedMutations.join(", ")}`);
  check(leadAttempts === 0 && checkoutAttempts === 0, "Commerce audit unexpectedly attempted a lead or payment");

  await context.close();
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Commerce audit passed at ${baseUrl}; no order was submitted.`);
}
