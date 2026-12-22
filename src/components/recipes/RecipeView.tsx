"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/tracking";

// GA4 recipe_view. It goes through trackEvent like every other event, so it
// reaches the GA4 property directly and not only Tag Manager's dataLayer.
export function RecipeView({ slug, line }: { slug: string; line: string }) {
  useEffect(() => {
    trackEvent("recipe_view", { recipe_slug: slug, recipe_line: line });
  }, [slug, line]);
  return null;
}
