"use client";

import { useCountryCode } from "@/components/site/useCountryCode";
import { useMounted } from "@/components/site/useMounted";
import { marketContacts } from "@/lib/market-contacts";

/**
 * In a distributor market the footer has to say who sells there, with their
 * own trade registration. Without it a page carrying someone else's CR and
 * VAT number reads as a local arm of The Base, which is not what either side
 * agreed to and not what the registration belongs to.
 *
 * A client component on purpose: the footer renders from fifteen places and
 * none of them carry a country, while the path already does.
 */
export function DistributorNote({ className }: { className?: string }) {
  const country = useCountryCode();
  const contacts = marketContacts(useMounted() ? country : "AE");
  if (!contacts.company) return null;

  return (
    <span className={className}>
      The Base products are distributed in this market by {contacts.company}
      {contacts.registration ? `, ${contacts.registration}` : ""}.
    </span>
  );
}
