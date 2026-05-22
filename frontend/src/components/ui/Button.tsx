import type { ButtonHTMLAttributes } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { btnDanger, btnGhost, btnPrimary, btnSecondary } from "../../theme/classes";
import { buttonHover, buttonTap } from "../../theme/motion";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const variantClass: Record<ButtonVariant, string> = {
  primary: btnPrimary,
  secondary: btnSecondary,
  ghost: btnGhost,
  danger: btnDanger,
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
};

export function Button({ variant = "primary", className = "", disabled, ...rest }: ButtonProps) {
  const reduce = useReducedMotion();

  return (
    <motion.button
      className={`${variantClass[variant]} ${className}`.trim()}
      disabled={disabled}
      whileHover={!disabled && !reduce ? buttonHover : undefined}
      whileTap={!disabled && !reduce ? buttonTap : undefined}
      transition={{ type: "spring", stiffness: 500, damping: 28 }}
      {...rest}
    />
  );
}
