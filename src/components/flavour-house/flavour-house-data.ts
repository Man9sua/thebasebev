// The extract range on /flavour-house. Edit lists here; the page and its numbers follow.
export type ExtractGroup = {
  id: string;
  label: string;
  note: string;
  colour: string;
  items: readonly string[];
  formats: string;
  use: string;
};

export const EXTRACT_GROUPS: readonly ExtractGroup[] = [
  {
    id: "spices", label: "Spices", note: "For karak, chai, winter lattes and spiced coffee", colour: "#8a4b2a",
    items: ["Cardamom", "Cinnamon", "Ginger", "Clove", "Nutmeg", "Allspice", "Black pepper", "Star anise", "Anise", "Fennel", "Coriander", "Turmeric", "Vanilla bourbon"],
    formats: "CO2, water", use: "Hot and iced",
  },
  {
    id: "citrus", label: "Citrus", note: "For iced tea, lemonades and Earl Grey", colour: "#e0a21b",
    items: ["Orange peel", "Lemon peel", "Lime", "Mandarin", "Grapefruit", "Bergamot"],
    formats: "CO2, water", use: "Iced and sparkling",
  },
  {
    id: "herbs-flowers", label: "Herbs and flowers", note: "For floral lattes, teas and mocktails", colour: "#7a8f5c",
    items: ["Mint", "Lemon balm", "Lemongrass", "Basil", "Rosemary", "Thyme", "Verbena", "Lavender", "Rose", "Jasmine", "Chamomile", "Linden", "Violet"],
    formats: "CO2, water", use: "Hot and iced",
  },
  {
    id: "coffee-tea", label: "Coffee and tea", note: "For coffee notes in bases, desserts and RTD", colour: "#4a3024",
    items: ["Green coffee", "Roasted coffee", "Green tea"],
    formats: "CO2, water", use: "Hot and iced",
  },
  {
    id: "hops", label: "Hops", note: "For alcohol free beer and hop water", colour: "#9aa83a",
    items: ["Citra", "Mosaic", "Cascade", "Amarillo", "Galaxy", "Saaz", "Centennial", "Chinook"],
    formats: "CO2", use: "Sparkling",
  },
  {
    id: "berries", label: "Berry powders", note: "Colour and fruit taste for premixes and smoothies", colour: "#a3243b",
    items: ["Raspberry", "Sea buckthorn", "Cranberry", "Blueberry", "Blackcurrant", "Rosehip", "Hibiscus", "Aronia", "Honeysuckle", "Apple"],
    formats: "Powder, liquid", use: "Cold and blended",
  },
  {
    id: "functional", label: "Functional", note: "For shots, energy drinks and wellness menus", colour: "#3f5a4a",
    items: ["Ginseng", "Eleutherococcus", "Echinacea", "Licorice", "Beetroot"],
    formats: "Dry extract", use: "Shots and RTD",
  },
];

export const FLAVOUR_FORMATS = [
  { title: "Liquid flavours", body: "Water soluble, for syrups, cordials and RTD drinks." },
  { title: "Dry flavours", body: "On a carrier, for premixes, powders and sachets." },
  { title: "Emulsions", body: "Cola and citrus, stable in sparkling drinks." },
  { title: "Plant extracts", body: "CO2 and water extracts of spices, citrus, herbs and hops." },
] as const;

export const FLAVOUR_STEPS = [
  { title: "Brief", body: "Your drink, your base, the taste you want and the market it sells in." },
  { title: "Samples", body: "Our lab builds the flavour and tests it in your base, hot and cold." },
  { title: "Approval", body: "You taste, we adjust until the cup is right." },
  { title: "Production", body: "The approved flavour goes into production with a specification and COA." },
] as const;
