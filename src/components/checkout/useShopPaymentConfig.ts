"use client";

import { useEffect, useState } from "react";
import type { StripeMode } from "@/lib/stripe-mode";

export function useShopPaymentConfig() {
  const [config, setConfig] = useState<{ ready: boolean; mode: StripeMode | null; loaded: boolean; publishableKey: string | null }>({ ready: false, mode: null, loaded: false, publishableKey: null });
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/checkout/stripe/config", { cache: "no-store", signal: controller.signal });
        const body = await response.json();
        if (!response.ok || body?.ok !== true) throw new Error("Payment configuration unavailable");
        const mode = body.payment?.mode;
        const key = body.payment?.embedded?.publishableKey;
        setConfig({ ready: body.payment?.ready === true && (mode === "test" || mode === "live"),
          mode: mode === "test" || mode === "live" ? mode : null, loaded: true,
          publishableKey: typeof key === "string" && key.startsWith(mode === "live" ? "pk_live_" : "pk_test_") ? key : null });
      } catch {
        if (!controller.signal.aborted) setConfig({ ready: false, mode: null, loaded: true, publishableKey: null });
      }
    }
    void load();
    return () => controller.abort();
  }, []);
  return config;
}
