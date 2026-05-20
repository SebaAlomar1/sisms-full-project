import type { ButtonHTMLAttributes } from "react";
import { btnDanger, btnGhost, btnPrimary, btnSecondary } from "../../theme/classes";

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

export function Button({ variant = "primary", className = "", ...rest }: ButtonProps) {
  return <button className={`${variantClass[variant]} ${className}`.trim()} {...rest} />;
}
