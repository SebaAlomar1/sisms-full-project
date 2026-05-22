import type { HTMLAttributes } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { card, cardPadding } from "../../theme/classes";
import { hoverLift } from "../../theme/motion";

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  padded?: boolean;
  interactive?: boolean;
};

export function Card({ padded = true, interactive = false, className = "", children, ...rest }: CardProps) {
  const reduce = useReducedMotion();
  const base = padded ? cardPadding : card;

  if (!interactive || reduce) {
    return (
      <div className={`${base} ${className}`.trim()} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={`${base} ${className}`.trim()}
      whileHover={hoverLift}
      transition={{ type: "spring", stiffness: 400, damping: 28 }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
