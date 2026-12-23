import styles from "./PaymentMethods.module.css";

// The order is fixed: cards first, then wallets. Only methods that checkout really accepts.
const METHODS = [
  { name: "Visa", file: "visa" },
  { name: "Mastercard", file: "mastercard" },
  { name: "American Express", file: "american-express" },
  { name: "Apple Pay", file: "apple-pay" },
  { name: "Google Pay", file: "google-pay" },
] as const;

export const PAYMENT_TEXT = {
  title: "Payment methods",
  note: "Secure card payments via Stripe. Bank transfer available for invoices.",
} as const;

/** Footer row above the copyright. The logos are a statement, not links. */
export function PaymentMethods({ text = PAYMENT_TEXT }: { text?: { title: string; note: string } }) {
  return (
    <section className={styles.payments} data-payment-methods aria-label={text.title}>
      <span className={styles.title}>{text.title}</span>
      <ul className={styles.logos}>
        {METHODS.map((method) => (
          <li key={method.file}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small local SVG */}
            <img src={`/images/payments/${method.file}.svg`} alt={method.name} width={38} height={24} loading="lazy" decoding="async" />
          </li>
        ))}
      </ul>
      <span className={styles.note}>{text.note}</span>
    </section>
  );
}
