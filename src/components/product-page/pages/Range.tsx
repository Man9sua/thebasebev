import type { CSSProperties, ReactNode } from "react";
import local from "./Range.module.css";

export type Use = { label: ReactNode; value: ReactNode; text: ReactNode };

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

export function Band({ title, text, action }: { title: ReactNode; text: ReactNode; action: ReactNode }) {
  return (
    <div className={local.band}>
      <div className={local.bandCopy}>
        <span className={local.bandTitle}>{title}</span>
        <span className={local.bandText}>{text}</span>
      </div>
      {action}
    </div>
  );
}

export function NoteCards({ items, columns = 3 }: { items: readonly { title: ReactNode; text: ReactNode }[]; columns?: number }) {
  return (
    <div className={local.notes} style={{ "--cols": columns } as CSSProperties}>
      {items.map((item, i) => (
        <div key={i} className={local.note}>
          <span className={local.noteTitle}>{item.title}</span>
          <span className={local.noteText}>{item.text}</span>
        </div>
      ))}
    </div>
  );
}

export { local as rangeStyles };
