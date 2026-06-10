import type { AuthUser, Role } from "../types/auth";

const KNOWN_ROLES: Role[] = ["EMPLOYEE", "TECHNICIAN", "ADMIN"];

export function isKnownRole(role: string | undefined): role is Role {
  return Boolean(role && KNOWN_ROLES.includes(role as Role));
}

export function homePathForRole(role: AuthUser["role"]): string {
  if (role === "ADMIN") return "/admin";
  if (role === "TECHNICIAN") return "/tech";
  return "/employee";
}
