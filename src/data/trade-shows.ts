// Trade shows The Base exhibited at, and the photos from the stands (files in public/images/story).
// Facts only: the shows are where we exhibited, not awards.
export const TRADE_SHOWS = [
  { name: "Gulfood", place: "Dubai, 2026", what: "The largest food trade show of the region. A stand with a bar where every visitor got a drink made on our bases." },
  { name: "World of Coffee Dubai", place: "Dubai", what: "A stand with a working bar: baristas tasted the bases with their own milk and coffee." },
  { name: "HORECA Riyadh", place: "Riyadh, December 2026", what: "A joint stand with our distributor in Saudi Arabia." },
] as const;

export const TRADE_SHOW_PHOTOS = [
  { file: "gulfood-stand", alt: "The Base stand at Gulfood in Dubai with visitors at the bar", caption: "Our stand at Gulfood 2026, Dubai", href: "/distributors", more: "Become a distributor" },
  { file: "gulfood-bar", alt: "Coffee machine and paper cups at The Base stand", caption: "The bar at the stand: every visitor gets a drink", href: "/request-samples", more: "Get free samples" },
  { file: "coffee-show-barista", alt: "A barista pours a drink in front of shelves with The Base packs", caption: "At World of Coffee Dubai", href: "/masterclasses", more: "Masterclasses for baristas" },
  { file: "gulfood-range", alt: "The Base chocolate, chai latte and raf packs on lit shelves", caption: "Part of the range on the stand wall", href: "/shop", more: "See the range" },
  { file: "gulfood-barista", alt: "A barista pours steamed milk into a The Base paper cup", caption: "Drinks are made in front of the guest", href: "/recipes", more: "Recipes with doses" },
  { file: "gulfood-entrance", alt: "Gulfood 2026 sign at the entrance to the exhibition in Dubai", caption: "Gulfood 2026, Dubai", href: "/contacts", more: "Meet the team" },
] as const;
