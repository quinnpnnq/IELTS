import type { ReactNode } from "react";
import type { SkillKey } from "../domain/types";
import { SKILL } from "../domain/skills";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export function Card({ children, className, stack, lift, as: As = "section", ...rest }:
  { children: ReactNode; className?: string; stack?: boolean; lift?: boolean; as?: "section" | "div" | "article" } & React.HTMLAttributes<HTMLElement>) {
  return <As className={cx("card", stack && "stack", lift && "lift", className)} {...rest}>{children}</As>;
}

export function CardTitle({ icon, children, count, className }: { icon?: ReactNode; children: ReactNode; count?: ReactNode; className?: string }) {
  return (
    <h2 className={cx("card-title", className)}>
      {icon}<span>{children}</span>{count != null && <span className="count-pill">{count}</span>}
    </h2>
  );
}

export const Bar = ({ value, thin, label }: { value: number; thin?: boolean; label?: string }) => (
  <div className={cx("bar", thin && "thin")} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)} aria-label={label}>
    <i style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
  </div>
);

export const Tag = ({ k }: { k: SkillKey }) => <span className={`tag tag-${k}`}>{SKILL[k].label}</span>;

export const Chip = ({ children, gold }: { children: ReactNode; gold?: boolean }) => <span className={cx("chip", gold && "gold")}>{children}</span>;

export { cx };
