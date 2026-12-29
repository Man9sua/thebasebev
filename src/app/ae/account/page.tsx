import type { Metadata } from "next";
import { AccountPage } from "@/components/account/AccountPage";
import { SITE_ORIGIN } from "@/lib/site-pages";

export const metadata: Metadata = {
  title: "Your account | The Base",
  description: "Your The Base orders and invoices.",
  alternates: { canonical: `${SITE_ORIGIN}/ae/account` },
  robots: { index: false, follow: false },
};

export default function AccountRoute() {
  return <AccountPage />;
}
