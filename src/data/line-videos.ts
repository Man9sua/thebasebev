// Short silent clips of our own drinks being made, 720 x 900. Cut from the company's footage;
// each stands under "How to make one cup" on its line page and on the page of its own product.
// `file` is the name in public/videos: an .mp4 and its first picture as .webp.
export type LineVideoItem = { line: string; flavour: string; file: string };

const LINE_VIDEOS: readonly LineVideoItem[] = [
  { line: "chai-latte", flavour: "Masala", file: "chai-latte" },
  { line: "matcha", flavour: "Anchan Blueberry", file: "matcha-anchan-blueberry" },
  { line: "matcha", flavour: "Mango Coconut", file: "matcha-mango-coconut" },
  { line: "chocolate", flavour: "Hot Chocolate Pudding", file: "hot-chocolate-pudding" },
  { line: "topping", flavour: "Vanilla", file: "cold-foam-vanilla-matcha" },
];

export const videosForLine = (line: string) => LINE_VIDEOS.filter((item) => item.line === line);
export const videoForProduct = (line: string, flavour: string) =>
  LINE_VIDEOS.find((item) => item.line === line && item.flavour === flavour);
