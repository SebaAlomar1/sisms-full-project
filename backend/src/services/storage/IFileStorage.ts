import type { Express } from "express";

export interface IFileStorage {
  saveForIncident(
    incidentId: number,
    file: Express.Multer.File
  ): Promise<{ relativePath: string; mime: string }>;
}
