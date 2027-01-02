// Ideas for the bar that the café carries out itself, shown on English line pages only for now.
// Owner, 2 Jan 2027: Sugar Free sachets ship in a silver doypack; a dispenser box is the café's own idea to copy.
export type BarIdea = { title: string; text: string; pictures: readonly { src: string; alt: string }[] };

export const BAR_IDEAS: Readonly<Record<string, BarIdea>> = {
  "sugar-free": {
    title: "How to keep sachets on the bar",
    text: "The sachets arrive in a resealable silver doypack of 100. Many bars move each flavour into its own box next to the coffee machine: the barista pulls a sachet from the slot at the bottom and the colour on the side shows the flavour from across the bar. The boxes in the photos are an idea, not part of the order: a café can make the same from cardboard, wood or acrylic. For a sweet drink add sugar or a sweetener with the sachet; for an unsweetened one the sachet is enough.",
    pictures: [
      { src: "/images/sugar-free/bar-dispenser-row.webp", alt: "Idea for the bar: Mint, Pistachio and Cherry sugar free sachet boxes standing on the bar" },
      { src: "/images/sugar-free/bar-dispenser-close.webp", alt: "Idea for the bar: Pistachio and Cherry sachet boxes with a tear-off slot at the bottom" },
      { src: "/images/sugar-free/bar-dispenser-tap.webp", alt: "Idea for the bar: Cherry and Mango sachet boxes on a bar next to a drinks tap" },
    ],
  },
};
