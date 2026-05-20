import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { getEnv } from "../config/env.js";
import { AppError } from "../errors/AppError.js";
import type { Role } from "@prisma/client";

interface JwtBody {
  sub: string;
  role: Role;
  email: string;
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "Missing or invalid authorization header");
  }
  const token = header.slice("Bearer ".length);
  try {
    const payload = jwt.verify(token, getEnv().JWT_SECRET) as JwtBody;
    req.user = { sub: payload.sub, role: payload.role, email: payload.email };
    next();
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
}
