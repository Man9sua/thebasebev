"use client";

import { requestConsentSettings } from "@/lib/consent";

export function CookieSettingsButton({ className, label = "Cookie settings" }: { className?: string; label?: string }) {
  return (
    <button type="button" className={className} onClick={requestConsentSettings}>
      {label}
    </button>
  );
}
