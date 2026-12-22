import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderThanks } from "@/components/checkout/OrderThanks";
import { SITE_ORIGIN } from "@/lib/site-pages";

export const metadata: Metadata = {
  title: "Order received | The Base",
  description: "Your The Base order: number, contents and delivery date.",
  alternates: { canonical: `${SITE_ORIGIN}/ae/order/thanks` },
  robots: { index: false, follow: false },
};

export default function OrderThanksRoute() {
  return <Suspense fallback={<main id="main" aria-busy="true">Checking your payment…</main>}><OrderThanks /></Suspense>;
}
