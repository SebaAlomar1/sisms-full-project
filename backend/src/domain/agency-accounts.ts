import type { OrgDepartmentCode } from "./org-departments.js";

/** Primary demo city — agency accounts use short emails (no city suffix). */
export const PRIMARY_DEMO_CITY_CODE = "DAMASCUS";

export function deptEmailSlug(deptCode: string): string {
  return deptCode.toLowerCase().replace(/_/g, "-");
}

/** Canonical agency login email for a department in a city. */
export function agencyEmail(deptCode: string, cityCode: string): string {
  const slug = deptEmailSlug(deptCode);
  if (cityCode.toUpperCase() === PRIMARY_DEMO_CITY_CODE) {
    return `agency-${slug}@sisms.local`;
  }
  return `agency-${slug}-${cityCode.toLowerCase()}@sisms.local`;
}

/**
 * Accept legacy long-form Damascus emails (agency-water-damascus@) and short docs form.
 */
export function resolveAgencyLoginEmail(raw: string): string {
  const email = raw.trim().toLowerCase();
  const damascusLong = /^agency-([a-z0-9-]+)-damascus@sisms\.local$/;
  const match = damascusLong.exec(email);
  if (match) {
    return `agency-${match[1]}@sisms.local`;
  }
  return email;
}

export function listAgencyEmailsForCity(cityCode: string, deptCodes: readonly OrgDepartmentCode[]): string[] {
  return deptCodes.map((code) => agencyEmail(code, cityCode));
}
