"use client";

import { useEffect, useState } from "react";
import { useCountryCode } from "@/components/site/useCountryCode";

const DEFAULT = "Your request is with our team. We reply within one business day by email or WhatsApp.";
const CONTACT_UAE = "Your message is with our team. We reply within an hour, Monday to Saturday, 9:00 to 18:00 Dubai time.";

/**
 * What we promise after a form, matched to the form that was sent.
 *
 * The contact page promises an hour, and only in the UAE: that is the desk
 * whose hours we know. Every other form, and every other market, keeps the
 * business day it has always promised.
 */
export function ThankYouLead({ className }: { className?: string }) {
  const home = useCountryCode() === "AE";
  const [fromContact, setFromContact] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- reading the query string once after hydration */
    setFromContact(new URLSearchParams(window.location.search).get("for") === "contact");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  return <p className={className}>{fromContact && home ? CONTACT_UAE : DEFAULT}</p>;
}
