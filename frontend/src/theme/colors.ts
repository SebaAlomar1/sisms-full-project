/** JS-accessible palette (charts, programmatic use). Matches tokens.css. */

export const palette = {
  primary: "#7C3AED",
  primaryHover: "#6D28D9",
  secondary: "#9333EA",
  accent: "#A855F7",
  success: "#22C55E",
  warning: "#F59E0B",
  error: "#EF4444",
  dark: {
    bgMain: "#0F172A",
    bgSecondary: "#111827",
    surface: "#1E293B",
    border: "#334155",
    textMain: "#F8FAFC",
    textSecondary: "#CBD5E1",
    textMuted: "#94A3B8",
  },
  light: {
    bgMain: "#F8FAFC",
    bgSecondary: "#F1F5F9",
    surface: "#FFFFFF",
    border: "#E2E8F0",
    textMain: "#0F172A",
    textSecondary: "#475569",
    textMuted: "#64748B",
  },
} as const;

export const incidentStatusColors: Record<string, string> = {
  NEW: palette.primary,
  IN_PROGRESS: palette.accent,
  NEEDS_INFO: palette.warning,
  RESOLVED: palette.success,
  CLOSED: palette.light.textMuted,
};
