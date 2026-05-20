import type { HTMLAttributes } from "react";
import { card, cardPadding } from "../../theme/classes";

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  padded?: boolean;
};

export function Card({ padded = true, className = "", children, ...rest }: CardProps) {
  const base = padded ? cardPadding : card;
  return (
    <div className={`${base} ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}
