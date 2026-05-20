import type { InputHTMLAttributes } from "react";
import { input } from "../../theme/classes";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  const { className = "", ...rest } = props;
  return <input className={`${input} ${className}`.trim()} {...rest} />;
}
