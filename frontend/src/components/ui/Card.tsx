import type { ReactNode } from "react";
import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { card, cardPadding } from "../../theme/classes";
import { hoverLift } from "../../theme/motion";

export type CardProps = Omit<HTMLMotionProps<"div">, "ref" | "children"> & {
  padded?: boolean;
  interactive?: boolean;
  children?: ReactNode;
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
