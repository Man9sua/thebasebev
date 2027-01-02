// Trade shows The Base exhibited at, and the photos from the stands (files in public/images/story).
// Facts only: the shows are where we exhibited, not awards.
export const TRADE_SHOWS = [
  { name: "Gulfood", place: "Dubai, 2026", what: "The largest food trade show of the region. A stand with a bar where every visitor got a drink made on our bases." },
  { name: "World of Coffee Dubai", place: "Dubai", what: "A stand with a working bar: baristas tasted the bases with their own milk and coffee." },
  { name: "HORECA Riyadh", place: "Riyadh, December 2026", what: "A joint stand with our distributor in Saudi Arabia." },
] as const;

// Gulfood 2026 photos are portrait (3:4); the World of Coffee one is cropped to match.
// Faces of visitors and staff are blurred in the crowd shots.
export const TRADE_SHOW_PHOTOS = [
  { file: "gulfood-visitors", alt: "Visitors at the bar of The Base stand at Gulfood 2026 in Dubai", caption: "Gulfood 2026: buyers at our bar", href: "/distributors", more: "Become a distributor" },
  { file: "gulfood-bar-2026", alt: "Espresso machine, grinder and The Base cups in front of the pack wall", caption: "The bar at the stand: every visitor gets a drink", href: "/request-samples", more: "Get free samples" },
  { file: "gulfood-pink-matcha", alt: "Pink Matcha pack on the bar with a screen showing a Pink Matcha Iced Latte", caption: "Pink Matcha Iced Latte, poured on the stand", href: "/recipes", more: "Recipes with doses" },
  { file: "gulfood-stand-wall", alt: "The Base stand at Gulfood 2026 in Dubai: big red logo and the pack wall", caption: "Our stand at Gulfood 2026, Dubai", href: "/contacts", more: "Visit the showroom" },
  { file: "gulfood-visitors-2", alt: "The Base stand at Gulfood 2026 with guests tasting drinks at the bar", caption: "Tastings all day at the stand", href: "/request-samples", more: "Get free samples" },
  { file: "gulfood-taste-wall", alt: "Wall of The Base packs on lit acrylic shelves under the words Where taste begins", caption: "The pack wall: Matcha, Raf, Chai Latte, Chocolate, Jam", href: "/shop", more: "See the range" },
  { file: "gulfood-chocolate", alt: "Chocolate Classic pack on a lit acrylic shelf at The Base stand", caption: "Chocolate, our best-loved line", href: "/chocolate", more: "Chocolate line" },
  { file: "gulfood-cups", alt: "Stacks of The Base paper cups on the bar", caption: "Cups ready for tastings", href: "/masterclasses", more: "Masterclasses for baristas" },
  { file: "coffee-show-barista", alt: "A barista pours a drink in front of shelves with The Base packs", caption: "At World of Coffee Dubai", href: "/contacts", more: "Meet the team" },
] as const;
