import { addCartItem, readCartItems, setCartItemQuantity } from "./cart-store";
import { trackAddToCart } from "./tracking";

export const CHECKOUT_HREF = "/checkout?country=AE";

/** Puts at least `quantity` packs in the cart before checkout. A pack already there is not bought
 *  twice, and whatever else is there stays: the checkout lists the whole order. The cart is read
 *  from storage here, so a click that lands before the page has finished loading counts the same. */
export function readyToBuy(product: { line: string; flavour: string; name: string }, quantity: number) {
  const { line, flavour, name } = product;
  const inCart = readCartItems().find((item) => item.slug === line && item.flavor === flavour)?.quantity ?? 0;
  if (inCart >= quantity) return true;
  if (inCart) setCartItemQuantity(line, flavour, quantity);
  else if (!addCartItem(line, flavour, quantity)) return false;
  trackAddToCart({ line, flavour, name, quantity: quantity - inCart, source: "buy_now" });
  return true;
}
