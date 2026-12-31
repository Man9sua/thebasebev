import type { Metadata, Viewport } from "next";
import { Exo_2 } from "next/font/google";
import { Analytics } from "@/components/analytics/Analytics";
import { LiveChat } from "@/components/site/LiveChat";
import { FloatingWhatsApp } from "@/components/site/FloatingWhatsApp";
import { CookieConsent } from "@/components/consent/CookieConsent";
import { SliderArrows } from "@/components/site/SliderArrows";
import { ScrollReveal } from "@/components/site/ScrollReveal";
import { LeadAttributionBridge } from "@/components/forms/LeadAttributionBridge";
import { MarketPrompt } from "@/components/site/MarketPrompt";
import { NewYearFireworks } from "@/components/site/NewYearFireworks";
import { FIRST_TOUCH_SCRIPT } from "@/components/forms/first-touch";
import { FORM_GUARD_SCRIPT } from "@/components/forms/form-guard";
import "./globals.css";

// Brand book: Exo 2.0. One variable file covers every weight.
const exo = Exo_2({
  subsets: ["latin", "latin-ext"],
  // optional: the first paint keeps the metric-matched fallback instead of jumping (CLS 0).
  display: "optional",
  variable: "--tbb-font-exo",
});


export const metadata: Metadata = {
  metadataBase: new URL("https://thebasebev.com"),
  icons: {
    icon: [
      { url: "/images/tild3336-6631-4266-b132-633931653131__--2.png", media: "(prefers-color-scheme: light)" },
      { url: "/images/tild6134-3365-4562-a632-363639376661__--1.png", media: "(prefers-color-scheme: dark)" },
    ],
    apple: "/images/tild3562-3037-4663-b430-636236313734__symbol_without_backg.png",
  },
  verification: {
    // Two Search Console owners: the original token, and thebasebev@gmail.com,
    // which had no property of its own. Dropping either unverifies that owner.
    google: [
      "gw6ZHJAqgrcIapYsvjt5SMRjnp3bR4uutMMrFQKGaUQ",
      "ZkXyp-tKUq2-TfeBSdbouLOYwleDSOJQswitQBrr3kM",
    ],
    other: {
      "msvalidate.01": "A011A869D7E602B7D45AA6063AA4D6BE",
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={exo.variable} suppressHydrationWarning>
      <head>
        <base href="/" />
        <script dangerouslySetInnerHTML={{ __html: FIRST_TOUCH_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: FORM_GUARD_SCRIPT }} />
        <link rel="alternate" type="application/rss+xml" title="The Base: drink recipes and bar notes" href="/rss.xml" />
      </head>
      <body className="t-body" suppressHydrationWarning>
        {/* The consent banner comes first in the document so a keyboard reaches
            Accept at once. It was last, and 97 elements stood in front of it.
            It is fixed with z-index 120, above every other overlay here, so
            the move changes nothing on screen. */}
        <CookieConsent />
        <SliderArrows />
        <ScrollReveal />
        {children}
        <LeadAttributionBridge />
        <MarketPrompt />
        <NewYearFireworks />
        <FloatingWhatsApp />
        <Analytics />
        <LiveChat />
      </body>
    </html>
  );
}
