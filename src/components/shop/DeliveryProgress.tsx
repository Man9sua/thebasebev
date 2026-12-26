import { uaeFreeDelivery } from "@/lib/shop-payment";
import { Money } from "@/components/shop/Money";
import styles from "./DeliveryProgress.module.css";

export function DeliveryProgress({ subtotal }: { subtotal: number }) {
  const { left: remaining, shown, target } = uaeFreeDelivery(subtotal);
  return <div className={styles.progress}>
    <p>{remaining ? <><Money minor={remaining} /> more for free delivery</> : "Your order qualifies for free delivery"}</p>
    <div className={styles.track} role="progressbar" aria-label="Product subtotal towards free UAE delivery"
      aria-valuemin={0} aria-valuemax={target / 100} aria-valuenow={shown / 100}>
      <span style={{ width: `${(shown / target) * 100}%` }} />
    </div>
  </div>;
}
