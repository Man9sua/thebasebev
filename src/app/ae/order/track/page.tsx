import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackOrder } from "@/components/checkout/TrackOrder";
import { SITE_ORIGIN } from "@/lib/site-pages";

export const metadata: Metadata = {
  title: "Track your order | The Base",
  description: "See where your The Base order is: paid, confirmed, packed, delivered.",
  alternates: { canonical: `${SITE_ORIGIN}/ae/order/track` },
  robots: { index: false, follow: false },
};

export default function TrackOrderRoute() {
  return <Suspense fallback={<main id="main" aria-busy="true">Loading your order…</main>}><TrackOrder /></Suspense>;
}
