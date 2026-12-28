import type { ReactNode } from "react";
import local from "./Range.module.css";

type Use = { label: ReactNode; value: ReactNode; text: ReactNode };

export function UseCards({ items }: { items: readonly Use[] }) {
  return (
    <div className={local.uses}>
      {items.map((item, i) => (
        <div key={i} className={local.use}>
          <span className={local.useLabel}>{item.label}</span>
          <span className={local.useValue}>{item.value}</span>
          <span className={local.useText}>{item.text}</span>
        </div>
      ))}
    </div>
  );
}

export { local as rangeStyles };
