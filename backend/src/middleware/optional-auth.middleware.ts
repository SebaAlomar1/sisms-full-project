import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { getEnv } from "../config/env.js";
import type { Role } from "@prisma/client";

interface JwtBody {
  sub: string;
  role: Role;
  email: string;
}

export function optionalAuthMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    next();
    return;
  }
  const token = header.slice("Bearer ".length);
  try {
    const payload = jwt.verify(token, getEnv().JWT_SECRET) as JwtBody;
    req.user = { sub: payload.sub, role: payload.role, email: payload.email };
  } catch {
    // ignore invalid token for optional routes
  }
  next();
}
