/** JS-accessible palette (charts, programmatic use). Matches tokens.css. */

export const palette = {
  primary: "#1A73E8",
  primaryHover: "#1557B0",
  secondary: "#9333EA",
  accent: "#0EA5E9",
  success: "#22C55E",
  warning: "#F59E0B",
  error: "#DC2626",
  dark: {
    bgMain: "#0F1419",
    bgSecondary: "#151B23",
    surface: "#1A222D",
    border: "rgba(248, 250, 252, 0.08)",
    textMain: "#F1F5F9",
    textSecondary: "#94A3B8",
    textMuted: "#64748B",
  },
  light: {
    bgMain: "#F5F5F7",
    bgSecondary: "#EBEBEF",
    surface: "#FFFFFF",
    border: "rgba(30, 41, 59, 0.1)",
    textMain: "#1E293B",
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
