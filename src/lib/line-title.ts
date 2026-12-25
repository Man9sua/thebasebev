/**
 * How a product and its flavour are named together.
 *
 * "Chocolate" and "Hot Chocolate" make "Hot Chocolate", not "Chocolate Hot
 * Chocolate": when the flavour already says the line, the flavour is the name.
 * Kept in its own file so the header search can use it without the checkout.
 */
export function lineTitle(productName: string, flavor: string) {
  if (!flavor) return productName;
  return flavor.toLowerCase().includes(productName.toLowerCase()) ? flavor : `${productName} ${flavor}`;
}
