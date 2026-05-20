/**
 * Semantic Tailwind class compositions — use these instead of raw slate/indigo utilities.
 * Requires tokens from tokens.css mapped in index.css @theme.
 */

const transition = "transition-colors duration-200 ease-out";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-main";

/* Layout */
export const shell = `min-h-screen bg-bg-main text-text-main ${transition}`;

export const aside = `border-r border-border bg-bg-secondary/95 backdrop-blur-sm ${transition}`;

export const asideHeader =
  "flex h-14 items-center border-b border-border px-4 text-sm font-semibold text-text-main";

export const headerBar =
  "flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface/90 px-4 shadow-nav backdrop-blur-md";

export const navLink = `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-text-secondary ${transition} hover:bg-surface hover:text-text-main`;

export const navLinkActive =
  "bg-surface text-text-main shadow-sm ring-1 ring-border";

export const iconBtn = `inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-text-secondary ${transition} hover:bg-bg-secondary hover:text-text-main ${focusRing}`;

export const mobileMenuBtn = `inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-text-secondary ${transition} hover:bg-bg-secondary hover:text-text-main md:hidden ${focusRing}`;

export const logoutBtn = `inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-text-main ${transition} hover:bg-bg-secondary ${focusRing}`;

export const headerUserMeta = "min-w-0 flex-1 text-end text-sm text-text-secondary md:text-start";

/* Public nav */
export const publicHeader =
  "sticky top-0 z-50 border-b border-border bg-surface/90 shadow-nav backdrop-blur-md";

export const publicNavLink = `rounded-lg px-3 py-2 text-sm font-medium text-text-secondary ${transition} hover:bg-bg-secondary hover:text-text-main`;

export const publicNavActive = "bg-bg-secondary text-text-main ring-1 ring-border";

export const publicFooter =
  "border-t border-border bg-surface/80 py-8 text-sm text-text-secondary";

export const brandMark =
  "flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-white shadow-sm";

export const skipLink =
  "sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white rtl:focus:left-auto rtl:focus:right-4";

/* Typography */
export const pageTitle = "text-xl font-semibold tracking-tight text-text-main";
export const pageTitleLg = "text-2xl font-semibold tracking-tight text-text-main";
export const pageLead = "mt-1 text-sm text-text-secondary";
export const sectionTitle = "text-lg font-medium text-text-main";
export const bodyText = "text-sm text-text-secondary";
export const mutedText = "text-sm text-text-muted";

/* Surfaces */
export const card = `rounded-xl border border-border bg-surface shadow-card ${transition}`;
export const cardPadding = `${card} p-4 sm:p-5`;
export const cardInteractive = `${card} hover:shadow-card-hover`;

export const kpiCard = "rounded-xl border border-border bg-surface p-4 shadow-card";
export const kpiLabel = "text-xs font-medium uppercase tracking-wide text-text-muted";
export const kpiValue = "mt-1 text-2xl font-semibold text-text-main";

/* Forms */
export const label = "mb-1.5 block text-sm font-medium text-text-secondary";

export const input = `w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-text-main outline-none ${transition} placeholder:text-text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50`;

export const textarea = `${input} min-h-[6rem] resize-y`;

export const select = input;

/* Buttons */
const btnBase = `inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm ${transition} disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

export const btnPrimary = `${btnBase} bg-primary text-white hover:bg-primary-hover`;

export const btnSecondary = `${btnBase} border border-border bg-surface text-text-main hover:bg-bg-secondary`;

export const btnGhost = `${btnBase} bg-transparent text-text-secondary shadow-none hover:bg-bg-secondary hover:text-text-main`;

export const btnDanger = `${btnBase} bg-error text-white hover:bg-error/90`;

export const btnLink = `inline-flex items-center gap-1.5 text-sm font-semibold text-primary ${transition} hover:text-primary-hover`;

export const linkBack = `${btnLink}`;

/* Tables */
export const tableWrap = "overflow-x-auto rounded-xl border border-border bg-surface shadow-card";

export const table = "min-w-full divide-y divide-border text-sm";

export const tableHead = "bg-bg-secondary/80";

export const tableHeadCell = "px-4 py-3 text-start font-semibold text-text-secondary";

export const tableRow = `${transition} hover:bg-bg-secondary/60`;

export const tableCell = "px-4 py-3 text-text-main";

/* Alerts */
export const alertBase = "rounded-lg border px-3 py-2 text-sm";
export const alertSuccess = `${alertBase} border-success/30 bg-success/10 text-success`;
export const alertWarning = `${alertBase} border-warning/30 bg-warning/10 text-warning`;
export const alertError = `${alertBase} border-error/30 bg-error/10 text-error`;

/* Hero / marketing */
export const heroSection =
  "relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/10 via-bg-main to-bg-secondary px-4 py-16 sm:px-6 sm:py-24";

export const heroBadge = "text-sm font-medium uppercase tracking-wide text-primary";

export const featureCard = `${cardInteractive} p-6`;

export const featureIconWrap = (tone: "primary" | "accent" | "secondary" = "primary") => {
  const tones = {
    primary: "bg-primary/15 text-primary",
    accent: "bg-accent/15 text-accent",
    secondary: "bg-secondary/15 text-secondary",
  };
  return `flex h-12 w-12 items-center justify-center rounded-xl ${tones[tone]}`;
};

/* Auth pages */
export const authCard = "mx-auto flex max-w-md flex-col justify-center px-4 py-16 sm:py-20";

/* Chart container */
export const chartCard = `${cardPadding}`;

/* Mobile nav panel */
export const mobileNavPanel = "border-t border-border bg-surface px-4 py-3 md:hidden";

/* Language switcher */
export const langSwitcher =
  "inline-flex items-center rounded-full border border-border bg-bg-secondary/90 p-0.5 shadow-sm";

export const langBtn = `rounded-full px-2.5 py-1.5 text-xs font-semibold text-text-secondary ${transition} hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-main`;

export const langBtnActive = "bg-surface text-primary shadow-sm";

export const textError = "text-sm text-error";

export const headerMetaDivider = "text-text-muted";

export const sidebarIcon = "h-4 w-4 shrink-0 text-primary";

/* Status badges */
export const badgeBase = "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1";

export const statusBadgeStyles = {
  NEW: `${badgeBase} bg-primary/15 text-primary ring-primary/30`,
  IN_PROGRESS: `${badgeBase} bg-accent/15 text-accent ring-accent/30`,
  NEEDS_INFO: `${badgeBase} bg-warning/15 text-warning ring-warning/30`,
  RESOLVED: `${badgeBase} bg-success/15 text-success ring-success/30`,
  CLOSED: `${badgeBase} bg-bg-secondary text-text-muted ring-border`,
} as const;

export const statusBadgeFallback = `${badgeBase} bg-bg-secondary text-text-secondary ring-border`;

/* Priority */
export const priorityLow = "text-success";
export const priorityMedium = "text-warning";
export const priorityHigh = "text-error";
export const priorityUnknown = "text-text-muted";

export const sectionIconPrimary = "h-5 w-5 text-primary";
export const sectionIconWarning = "h-5 w-5 text-warning";

export const notificationItem = `${card} flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between`;
