import type { AuthUser } from "../types/auth";

export function homePathForRole(role: AuthUser["role"]): string {
  if (role === "ADMIN") return "/admin";
  if (role === "TECHNICIAN") return "/tech";
  return "/employee";
}
