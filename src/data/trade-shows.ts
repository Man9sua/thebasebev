// Trade shows The Base exhibited at, and the photos from the stands (files in public/images/story).
// Facts only: the shows are where we exhibited, not awards.
export const TRADE_SHOWS = [
  { name: "Gulfood", place: "Dubai, 2026", what: "The largest food trade show of the region. A stand with a bar where every visitor got a drink made on our bases." },
  { name: "World of Coffee Dubai", place: "Dubai", what: "A stand with a working bar: baristas tasted the bases with their own milk and coffee." },
  { name: "HORECA Riyadh", place: "Riyadh, December 2026", what: "A joint stand with our distributor in Saudi Arabia." },
] as const;

// Gulfood 2026 photos are portrait (3:4); the World of Coffee one is cropped to match.
export const TRADE_SHOW_PHOTOS = [
  { file: "gulfood-stand-wall", alt: "The Base stand at Gulfood 2026 in Dubai: big red logo and the pack wall", caption: "Our stand at Gulfood 2026, Dubai", href: "/distributors", more: "Become a distributor" },
  { file: "gulfood-bar-2026", alt: "Espresso machine, grinder and The Base cups in front of the pack wall", caption: "The bar at the stand: every visitor gets a drink", href: "/request-samples", more: "Get free samples" },
  { file: "gulfood-pink-matcha", alt: "Pink Matcha pack on the bar with a screen showing a Pink Matcha Iced Latte", caption: "Pink Matcha Iced Latte, poured on the stand", href: "/recipes", more: "Recipes with doses" },
  { file: "gulfood-taste-wall", alt: "Wall of The Base packs on lit acrylic shelves under the words Where taste begins", caption: "The pack wall: Matcha, Raf, Chai Latte, Chocolate, Jam", href: "/shop", more: "See the range" },
  { file: "gulfood-wall-angle", alt: "Anchan Blueberry and Pink Matcha packs on lit shelves", caption: "Matcha line on the wall", href: "/matcha", more: "Matcha line" },
  { file: "gulfood-cups", alt: "Stacks of The Base paper cups on the bar", caption: "Cups ready for tastings", href: "/masterclasses", more: "Masterclasses for baristas" },
  { file: "gulfood-wall-grid", alt: "Frappe, Milkshake, Cordial and Iced Tea packs on the wall", caption: "Frappe, Milkshake, Cordial, Iced Tea", href: "/shop", more: "All product lines" },
  { file: "gulfood-wall-close", alt: "Topping, Iced Tea, Sugar Syrup, Matcha and Jam packs close up", caption: "Topping, Sugar Syrup and Jam bases", href: "/request-samples", more: "Try the bases" },
  { file: "coffee-show-barista", alt: "A barista pours a drink in front of shelves with The Base packs", caption: "At World of Coffee Dubai", href: "/contacts", more: "Meet the team" },
] as const;
