// What a signed-in buyer sees, read from Odoo on the server only (never from the browser).
// Everything is scoped to the partners whose email matches the signed-in email, and to their company.
import mapping from "@/data/shop-odoo.json";
import type { OdooPaymentConfig } from "@/lib/odoo-paid-order";

export type AccountOrder = Readonly<{ id: number; name: string; date: string | null; total: number; currency: string; state: string; delivery: string | null;
  lines: readonly { name: string; quantity: number; slug: string | null; flavor: string | null }[] }>;
export type AccountInvoice = Readonly<{ id: number; name: string; date: string | null; due: string | null; total: number; open: number; currency: string; paid: string }>;
// pricelist: the company's own Odoo price list when it is not the shop's list (id from shop-odoo.json); the site still charges list prices online.
export type AccountData = Readonly<{ name: string | null; pricelist: string | null; orders: readonly AccountOrder[]; invoices: readonly AccountInvoice[] }>;

const ODOO_ORIGIN = "https://odoo.thebasebev.com";
const byProduct = new Map(mapping.records.flatMap((row) => row.products ? [[row.products.id, { slug: row.slug, flavor: row.flavor }] as const] : []));
const ids = (value: unknown) => Array.isArray(value) ? value.filter((id): id is number => Number.isSafeInteger(id)) : [];
const many2one = (value: unknown) => Array.isArray(value) && Number.isSafeInteger(value[0]) ? { id: value[0] as number, name: String(value[1] ?? "") } : null;
// Odoo product names arrive as "[MS-028-F50] MILKSHAKE - PEANUT BUTTER (SAMPLE)": drop the code, tame the capitals.
export function productLabel(raw: string) {
  let name = raw.replace(/^\[[^\]]*\]\s*/, "").trim();
  const sample = /\(sample\)\s*$/i.test(name);
  name = name.replace(/\s*\(sample\)\s*$/i, "").replace(/\s+-\s+/g, " ");
  if (name === name.toUpperCase()) name = name.toLowerCase().replace(/(^|[\s(/])([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());
  return sample ? `${name}, sample` : name;
}
const day = (value: unknown) => typeof value === "string" && value ? value.slice(0, 10) : null;

async function call(config: OdooPaymentConfig, model: string, method: string, body: Record<string, unknown>) {
  if (new URL(config.url).origin !== ODOO_ORIGIN || !config.apiKey) throw new Error("ODOO_NOT_CONFIGURED");
  const response = await fetch(new URL(`/json/2/${model}/${method}`, config.url), {
    method: "POST", redirect: "manual", signal: AbortSignal.timeout(8_000),
    headers: { Authorization: `bearer ${config.apiKey}`, "Content-Type": "application/json", ...(config.database ? { "X-Odoo-Database": config.database } : {}) },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`ODOO_HTTP_${response.status}`);
  return response.json() as Promise<unknown>;
}

const ORDER_FIELDS = ["name", "date_order", "amount_total", "currency_id", "state", "order_line"];
const rows = (value: unknown) => (Array.isArray(value) ? value : []) as Record<string, unknown>[];

/** Company partners that belong to this email; empty when Odoo does not know it. */
export async function partnersFor(config: OdooPaymentConfig, email: string) {
  const found = rows(await call(config, "res.partner", "search_read", { domain: [["email", "=ilike", email]], fields: ["id", "name", "commercial_partner_id", "property_product_pricelist"], limit: 10 }));
  const companies = [...new Set(found.map((row) => many2one(row.commercial_partner_id)?.id ?? (row.id as number)).filter(Number.isSafeInteger))];
  const name = found.map((row) => many2one(row.commercial_partner_id)?.name || String(row.name ?? "")).find(Boolean) ?? null;
  const own = found.map((row) => many2one(row.property_product_pricelist)).find((list) => list && list.id !== mapping.pricelistId);
  return { companies, name, pricelist: own?.name || null };
}

export async function readAccount(config: OdooPaymentConfig, email: string): Promise<AccountData> {
  const { companies, name, pricelist } = await partnersFor(config, email);
  if (!companies.length) return { name: null, pricelist: null, orders: [], invoices: [] };
  const scope = ["partner_id", "child_of", companies];
  const [orderRows, invoiceRows] = await Promise.all([
    // delivery_status exists from Odoo 17; an older instance rejects the field, so ask again without it.
    call(config, "sale.order", "search_read", { domain: [scope, ["state", "in", ["sale", "done"]]], fields: [...ORDER_FIELDS, "delivery_status"], order: "date_order desc", limit: 30 })
      .catch(() => call(config, "sale.order", "search_read", { domain: [scope, ["state", "in", ["sale", "done"]]], fields: ORDER_FIELDS, order: "date_order desc", limit: 30 })).then(rows),
    call(config, "account.move", "search_read", { domain: [scope, ["move_type", "=", "out_invoice"], ["state", "=", "posted"]], fields: ["name", "invoice_date", "invoice_date_due", "amount_total", "amount_residual", "payment_state", "currency_id"], order: "invoice_date desc", limit: 30 }).then(rows),
  ]);
  const lineIds = orderRows.flatMap((row) => ids(row.order_line));
  const lineRows = lineIds.length ? rows(await call(config, "sale.order.line", "read", { ids: lineIds, fields: ["order_id", "product_id", "name", "product_uom_qty", "display_type", "is_delivery"] })) : [];
  const linesByOrder = new Map<number, AccountOrder["lines"][number][]>();
  for (const line of lineRows) {
    if (line.display_type || line.is_delivery) continue;
    const order = many2one(line.order_id)?.id;
    if (!order) continue;
    const product = byProduct.get(many2one(line.product_id)?.id ?? -1);
    const list = linesByOrder.get(order) ?? [];
    list.push({ name: productLabel(String(many2one(line.product_id)?.name || line.name || "").split("\n")[0]!), quantity: Number(line.product_uom_qty) || 0, slug: product?.slug ?? null, flavor: product?.flavor ?? null });
    linesByOrder.set(order, list);
  }
  return {
    name, pricelist,
    orders: orderRows.map((row) => ({ id: row.id as number, name: String(row.name ?? ""), date: day(row.date_order), total: Number(row.amount_total) || 0,
      currency: many2one(row.currency_id)?.name || "AED", state: String(row.state ?? ""), delivery: typeof row.delivery_status === "string" ? row.delivery_status : null, lines: linesByOrder.get(row.id as number) ?? [] })),
    invoices: invoiceRows.map((row) => ({ id: row.id as number, name: String(row.name ?? ""), date: day(row.invoice_date), due: day(row.invoice_date_due),
      total: Number(row.amount_total) || 0, open: Number(row.amount_residual) || 0, currency: many2one(row.currency_id)?.name || "AED", paid: String(row.payment_state ?? "") })),
  };
}

/** A download link for one invoice PDF, only if the invoice belongs to this email's company. */
export async function invoicePdfUrl(config: OdooPaymentConfig, email: string, invoiceId: number) {
  const { companies } = await partnersFor(config, email);
  if (!companies.length || !Number.isSafeInteger(invoiceId)) return null;
  const [own] = rows(await call(config, "account.move", "search_read", { domain: [["id", "=", invoiceId], ["partner_id", "child_of", companies], ["move_type", "=", "out_invoice"], ["state", "=", "posted"]], fields: ["id"], limit: 1 }));
  if (!own) return null;
  const path = await call(config, "account.move", "get_portal_url", { ids: [invoiceId], report_type: "pdf", download: true });
  if (typeof path !== "string" || !path.startsWith("/")) return null;
  return new URL(path, ODOO_ORIGIN).toString();
}
