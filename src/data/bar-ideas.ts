// Ideas for the bar that the café carries out itself, shown on English line pages only for now.
// Owner, 2 Jan 2027: Sugar Free sachets ship in a silver doypack; a dispenser box is the café's own idea to copy.
export type BarIdea = { title: string; text: string; pictures: readonly { src: string; alt: string }[] };

export const BAR_IDEAS: Readonly<Record<string, BarIdea>> = {
  "sugar-free": {
    title: "How to keep sachets on the bar",
    text: "The sachets arrive in a resealable silver doypack of 100. Many bars move each flavour into its own box next to the coffee machine: the barista pulls a sachet from the slot at the bottom and the colour on the side shows the flavour from across the bar. You can have a box like this made from wood or acrylic. For a sweet drink add sugar or a sweetener with the sachet; for an unsweetened one the sachet is enough.",
    pictures: [
      { src: "/images/sugar-free/bar-dispenser-raspberry.webp", alt: "Idea for the bar: a Raspberry sugar free sachet box with a slot at the bottom" },
      { src: "/images/sugar-free/bar-dispenser-cherry.webp", alt: "Idea for the bar: a Cherry sugar free sachet box with a slot at the bottom" },
      { src: "/images/sugar-free/bar-dispenser-pistachio.webp", alt: "Idea for the bar: a Pistachio sugar free sachet box with a slot at the bottom" },
    ],
  },
};
