"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/site/Icons";
import { SITE_FACTS } from "@/content/site-facts";
import { addCartItem } from "@/lib/cart-store";
import { ODOO_ACCOUNT_URL } from "@/lib/site-config";
import styles from "./AccountPage.module.css";

type Line = { name: string; quantity: number; slug: string | null; flavor: string | null };
type Order = { id: number; name: string; date: string | null; total: number; currency: string; delivery?: string | null; lines: Line[] };
type Invoice = { id: number; name: string; date: string | null; due: string | null; total: number; open: number; currency: string; paid: string };
type State =
  | { kind: "loading" }
  | { kind: "off" }
  | { kind: "error"; message: string }
  | { kind: "email"; message?: string }
  | { kind: "code"; email: string; message?: string }
  | { kind: "in"; email: string; name: string | null; pricelist: string | null; orders: Order[]; invoices: Invoice[] };

const money = (amount: number, currency: string) => `${currency} ${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const date = (value: string | null) => value ? new Date(`${value}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";
// Odoo sale.order delivery_status, in the words a buyer uses.
const DELIVERY: Record<string, string> = { pending: "Preparing", started: "On the way", partial: "Partly delivered", full: "Delivered" };
// One sheet per line in public/files/lines; the rest of the lines have no sheet yet.
const LINE_SHEETS = new Set(["at-home", "chai-latte", "chocolate", "cordial", "cream-latte", "frappe", "garnish", "iced-tea", "matcha", "milkshake", "raf-coffee", "sugar-free", "sugar-syrup", "tea", "topping", "vending"]);
const lineName = (slug: string) => slug.split("-").map((word) => word[0]!.toUpperCase() + word.slice(1)).join(" ");
const DOCUMENTS = [
  { label: "Catalogue, all lines", href: "/files/the-base-catalogue.pdf" },
  { label: "Bar recipe cards", href: "/files/the-base-bar-recipe-cards.pdf" },
  { label: "Barista guide", href: "/files/barista-guide.pdf" },
] as const;
const WHATSAPP = `${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent("Hello The Base, I need help with my account.")}`;

async function post(body: Record<string, string>) {
  const response = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json().catch(() => null) as { ok?: boolean; error?: { code?: string; message?: string } } | null;
  return { ok: response.ok && data?.ok === true, code: data?.error?.code, message: data?.error?.message ?? "Something went wrong. Please try again." };
}

async function fetchAccount(): Promise<State> {
  const response = await fetch("/api/account", { cache: "no-store" }).catch(() => null);
  const data = await response?.json().catch(() => null);
  if (!response || response.status === 503) return { kind: "off" };
  if (!data?.ok) return { kind: "error", message: data?.error?.message ?? "We could not load your account." };
  return data.signedIn ? { kind: "in", email: data.email, name: data.name, pricelist: data.pricelist ?? null, orders: data.orders, invoices: data.invoices } : { kind: "email" };
}

export function AccountPage() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [busy, setBusy] = useState(false);
  const [repeated, setRepeated] = useState<number | null>(null);

  const load = useCallback(() => fetchAccount().then(setState), []);

  useEffect(() => {
    let live = true;
    fetchAccount().then((next) => { if (live) setState(next); });
    return () => { live = false; };
  }, []);

  async function askCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    setBusy(true);
    const result = await post({ action: "code", email });
    setBusy(false);
    setState(result.ok ? { kind: "code", email } : { kind: "email", message: result.message });
  }

  async function checkCode(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.kind !== "code") return;
    const code = String(new FormData(event.currentTarget).get("code") ?? "");
    setBusy(true);
    const result = await post({ action: "verify", code });
    setBusy(false);
    if (result.ok) { setState({ kind: "loading" }); void load(); } else setState({ ...state, message: result.message });
  }

  async function signOut() {
    await post({ action: "logout" });
    setState({ kind: "email" });
  }

  function repeat(order: Order) {
    const lines = order.lines.filter((line) => line.slug && line.flavor && line.quantity > 0);
    for (const line of lines) addCartItem(line.slug!, line.flavor!, Math.round(line.quantity));
    setRepeated(order.id);
  }

  return (
    <main id="main" className={styles.page}>
      <h1>Your account</h1>

      {state.kind === "loading" && <p className={styles.note} aria-busy="true">Loading…</p>}

      {state.kind === "off" && (
        <div className={styles.card}>
          <p>Orders and invoices are in our customer portal for now.</p>
          <a className="ds-btn-primary" href={ODOO_ACCOUNT_URL} target="_blank" rel="noopener noreferrer">Open orders and invoices</a>
        </div>
      )}

      {state.kind === "error" && <div className={styles.card}><p>{state.message}</p><button type="button" className="ds-btn-secondary" onClick={() => { setState({ kind: "loading" }); void load(); }}>Try again</button></div>}

      {state.kind === "email" && (
        <form className={styles.card} onSubmit={askCode}>
          <p>Sign in with the email you use for orders with The Base. We send a 6-digit code, no password needed.</p>
          <label className={styles.field}><span>Email</span><input name="email" type="email" autoComplete="email" inputMode="email" required /></label>
          {state.message && <p className={styles.error} role="alert">{state.message}</p>}
          <button type="submit" className="ds-btn-primary" disabled={busy}>Send me a code</button>
        </form>
      )}

      {state.kind === "code" && (
        <form className={styles.card} onSubmit={checkCode}>
          <p>If {state.email} is the email on your orders, a code is on its way. It works for 10 minutes.</p>
          <label className={styles.field}><span>Code</span><input name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
          {state.message && <p className={styles.error} role="alert">{state.message}</p>}
          <button type="submit" className="ds-btn-primary" disabled={busy}>Sign in</button>
          <p className={styles.note}>No email after 2 minutes? Check spam, or <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.</p>
        </form>
      )}

      {state.kind === "in" && (
        <>
          <p className={styles.who}>Signed in as {state.email} <button type="button" className={styles.link} onClick={signOut}>Sign out</button></p>

          {state.pricelist && (
            <div className={styles.card}>
              <p>Your company has its own prices: {state.pricelist}. Online checkout charges list prices, so for your prices send the order to your manager.</p>
              <a className="ds-btn-primary ds-btn-sm" target="_blank" rel="noopener noreferrer"
                href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, I would like to order at our price list (${state.pricelist}).${state.orders[0]?.lines.length ? ` Same as ${state.orders[0].name}: ${state.orders[0].lines.map((line) => `${line.name} x ${line.quantity}`).join(", ")}.` : ""}`)}`}>
                <WhatsAppIcon size={16} /> Order at my prices
              </a>
            </div>
          )}

          <section aria-labelledby="orders-title">
            <h2 id="orders-title">Orders</h2>
            {!state.orders.length && <p className={styles.note}>No orders on this email yet.</p>}
            <ul className={styles.list}>
              {state.orders.map((order) => {
                const canRepeat = order.lines.some((line) => line.slug && line.flavor);
                return (
                  <li key={order.id} className={styles.card}>
                    <div className={styles.row}><strong>{order.name}</strong><span>{date(order.date)}{order.delivery && DELIVERY[order.delivery] ? `, ${DELIVERY[order.delivery]}` : ""}</span></div>
                    <p className={styles.note}>{order.lines.map((line) => `${line.name} × ${line.quantity}`).join(", ")}</p>
                    <div className={styles.row}><span>{money(order.total, order.currency)}</span>
                      {canRepeat && (repeated === order.id
                        ? <Link className="ds-btn-primary ds-btn-sm" href="/checkout">In the basket, go to checkout</Link>
                        : <button type="button" className="ds-btn-secondary ds-btn-sm" onClick={() => repeat(order)}>Order again</button>)}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          <section aria-labelledby="invoices-title">
            <h2 id="invoices-title">Invoices</h2>
            {!state.invoices.length && <p className={styles.note}>No invoices on this email yet.</p>}
            <ul className={styles.list}>
              {state.invoices.map((invoice) => (
                <li key={invoice.id} className={styles.card}>
                  <div className={styles.row}><strong>{invoice.name}</strong><span>{date(invoice.date)}</span></div>
                  <div className={styles.row}>
                    <span>{money(invoice.total, invoice.currency)}{invoice.open > 0.009 ? `, to pay ${money(invoice.open, invoice.currency)}${invoice.due ? ` by ${date(invoice.due)}` : ""}` : ", paid"}</span>
                    <a className="ds-btn-secondary ds-btn-sm" href={`/api/account/invoice?id=${invoice.id}`}>PDF</a>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="documents-title">
            <h2 id="documents-title">Documents</h2>
            <div className={styles.card}>
              {(() => {
                const bought = [...new Set(state.orders.flatMap((order) => order.lines.map((line) => line.slug)).filter((slug): slug is string => !!slug && LINE_SHEETS.has(slug)))];
                return bought.length ? (
                  <>
                    <p className={styles.note}>For what you buy: doses, recipes and pack details.</p>
                    <ul className={styles.docs}>{bought.map((slug) => <li key={slug}><a href={`/files/lines/the-base-${slug}.pdf`} target="_blank" rel="noopener noreferrer">{lineName(slug)} sheet, PDF</a></li>)}</ul>
                  </>
                ) : null;
              })()}
              <ul className={styles.docs}>
                {DOCUMENTS.map((doc) => <li key={doc.href}><a href={doc.href} target="_blank" rel="noopener noreferrer">{doc.label}, PDF</a></li>)}
                <li><Link href="/ae/certificates">Certificates: ISO 22000, HACCP, Halal, BRCGS</Link></li>
              </ul>
            </div>
          </section>

          <div className={styles.card}>
            <p>Your manager answers orders, prices and deliveries on WhatsApp.</p>
            <a className="ds-btn-primary ds-btn-sm" target="_blank" rel="noopener noreferrer"
              href={`${SITE_FACTS.whatsapp.href}?text=${encodeURIComponent(`Hello The Base, this is ${state.name || state.email}.`)}`}>
              <WhatsAppIcon size={16} /> Message my manager
            </a>
          </div>

          <p className={styles.note}>Questions about an order or invoice? <a href={WHATSAPP} target="_blank" rel="noopener noreferrer"><WhatsAppIcon size={16} /> WhatsApp us</a> or write to sales@thebasebev.com.</p>
        </>
      )}
    </main>
  );
}
