"use client";

import { useEffect } from "react";

type DataLayerWindow = Window & { dataLayer?: Record<string, unknown>[] };

// GA4 recipe_view through the GTM dataLayer.
export function RecipeView({ slug, line }: { slug: string; line: string }) {
  useEffect(() => {
    const target = window as DataLayerWindow;
    target.dataLayer = target.dataLayer ?? [];
    target.dataLayer.push({ event: "recipe_view", recipe_slug: slug, recipe_line: line });
  }, [slug, line]);
  return null;
}
