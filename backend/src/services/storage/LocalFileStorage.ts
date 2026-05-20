import fs from "node:fs/promises";
import path from "node:path";
import type { Express } from "express";
import type { IFileStorage } from "./IFileStorage.js";

export class LocalFileStorage implements IFileStorage {
  constructor(private readonly rootDir: string) {}

  async saveForIncident(
    incidentId: number,
    file: Express.Multer.File
  ): Promise<{ relativePath: string; mime: string }> {
    const dir = path.join(this.rootDir, String(incidentId));
    await fs.mkdir(dir, { recursive: true });
    const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const full = path.join(dir, safeName);
    await fs.writeFile(full, file.buffer);
    const relativePath = path.join("uploads", String(incidentId), safeName).replace(/\\/g, "/");
    return { relativePath, mime: file.mimetype };
  }
}
