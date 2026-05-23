const API_BASE =
  typeof import.meta.env.VITE_API_URL === "string" && import.meta.env.VITE_API_URL.trim() !== ""
    ? import.meta.env.VITE_API_URL.trim().replace(/\/+$/, "")
    : "";

/** Public URL for a stored attachment path (served at `/uploads` on the API). */
export function attachmentPublicUrl(filePath: string): string {
  const normalized = filePath.replace(/\\/g, "/").replace(/^\/+/, "");
  const pathOnApi = normalized.startsWith("uploads/") ? `/${normalized}` : `/uploads/${normalized}`;
  return API_BASE ? `${API_BASE}${pathOnApi}` : pathOnApi;
}

export function attachmentDisplayName(filePath: string): string {
  const base = filePath.replace(/\\/g, "/").split("/").pop() ?? "file";
  const withoutTimestamp = base.replace(/^\d+-/, "");
  return withoutTimestamp || base;
}

export function isImageMime(mime: string): boolean {
  return mime.startsWith("image/");
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}
