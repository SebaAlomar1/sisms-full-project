/**
 * Semantic Tailwind class compositions — global premium UI tokens.
 */

const transition = "transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]";
const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-bg-main";

/* Layout */
export const shell = `min-h-screen bg-bg-main text-text-main ${transition}`;

export const shellDashboard = "h-dvh max-h-dvh overflow-hidden bg-bg-main text-text-main";

export const aside =
  "border-e border-border bg-[image:var(--gradient-sidebar)] shadow-nav backdrop-blur-xl";

export const asideHeader =
  "flex h-14 items-center border-b border-border px-4 text-sm font-semibold tracking-tight text-text-main";

export const headerBar =
  "flex h-14 shrink-0 items-center gap-3 border-b border-border bg-surface/85 px-4 shadow-nav backdrop-blur-xl";

export const glassHeader =
  "dashboard-top-header flex h-14 w-full shrink-0 items-center gap-2 border-b border-border/80 bg-surface/80 px-3 shadow-nav backdrop-blur-2xl backdrop-saturate-150 sm:gap-3 sm:px-4 supports-[backdrop-filter]:bg-surface/70";

export const headerFixedSpacer = "h-14 shrink-0 sm:h-16";

export const navLink = `group flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-text-secondary ${transition} hover:bg-primary-soft hover:text-text-main hover:shadow-sm`;

export const navLinkActive =
  "bg-primary-soft text-primary shadow-sm ring-1 ring-primary/20";

export const navLinkIcon = "h-4 w-4 shrink-0 text-text-muted transition-colors duration-300 group-hover:text-primary";

export const navLinkIconActive = "h-4 w-4 shrink-0 text-primary";

export const iconBtn = `inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-secondary shadow-sm ${transition} hover:border-primary/30 hover:bg-primary-soft hover:text-primary hover:shadow-md ${focusRing}`;

export const mobileMenuBtn = `inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-secondary shadow-sm ${transition} hover:bg-primary-soft hover:text-primary md:hidden ${focusRing}`;

export const logoutBtn = `inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-text-main shadow-sm ${transition} hover:border-error/30 hover:bg-error/10 hover:text-error ${focusRing}`;

export const headerUserMeta = "min-w-0 flex-1 text-end text-sm text-text-secondary md:text-start";

/* Public nav */
export const publicHeader =
  "fixed top-0 left-0 right-0 z-50 w-full border-b border-border/80 bg-surface/80 shadow-nav backdrop-blur-2xl backdrop-saturate-150 supports-[backdrop-filter]:bg-surface/70";

export const modalBackdrop = "fixed inset-0 cursor-default bg-[var(--overlay)] backdrop-blur-md";

export const modalPanel =
  "relative z-[1] w-full max-w-md rounded-2xl border border-border bg-[image:var(--gradient-surface)] p-6 shadow-modal sm:max-w-lg";

export const publicNavLink = `rounded-xl px-3 py-2 text-sm font-medium text-text-secondary ${transition} hover:bg-primary-soft hover:text-text-main`;

export const publicNavActive = "bg-primary-soft text-primary ring-1 ring-primary/25 shadow-sm";

export const publicFooter =
  "border-t border-border bg-surface/90 py-10 text-sm text-text-secondary backdrop-blur-sm";

export const brandMark =
  "flex h-9 w-9 items-center justify-center rounded-xl bg-[image:var(--gradient-brand)] text-sm font-bold text-white shadow-glow";

export const skipLink =
  "sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-glow rtl:focus:left-auto rtl:focus:right-4";

/* Typography */
export const pageTitle = "text-2xl font-semibold tracking-tight text-text-main sm:text-[1.65rem]";
export const pageTitleLg = "text-3xl font-bold tracking-tight text-text-main sm:text-4xl";
export const pageLead = "mt-2 text-base leading-relaxed text-text-secondary";
export const sectionTitle = "text-lg font-semibold tracking-tight text-text-main";
export const bodyText = "text-sm leading-relaxed text-text-secondary";
export const mutedText = "text-sm text-text-muted";

/* Surfaces */
export const card = `rounded-2xl border border-border bg-surface shadow-card ${transition}`;
export const cardPadding = `${card} p-5 sm:p-6`;
export const cardInteractive = `${card} hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-card-hover`;

export const kpiCard =
  "rounded-2xl border border-border bg-surface p-5 shadow-card transition-all duration-300 hover:border-primary/15 hover:shadow-card-hover";
export const kpiLabel = "text-xs font-semibold uppercase tracking-wider text-text-muted";
export const kpiValue = "mt-2 text-3xl font-bold tracking-tight text-text-main";

/* Forms */
export const label = "mb-2 block text-sm font-medium text-text-secondary";

export const input = `w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-text-main shadow-sm outline-none ${transition} placeholder:text-text-muted hover:border-primary/25 focus:border-primary focus:shadow-glow focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50`;

export const textarea = `${input} min-h-[7rem] resize-y`;

export const select = input;

/* Buttons */
const btnBase = `inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm ${transition} disabled:cursor-not-allowed disabled:opacity-50 ${focusRing}`;

export const btnPrimary = `${btnBase} bg-[image:var(--gradient-primary-btn)] text-white shadow-glow hover:brightness-110 hover:shadow-card-hover active:scale-[0.98]`;

export const btnSecondary = `${btnBase} border border-border bg-surface text-text-main hover:border-primary/30 hover:bg-primary-soft hover:shadow-md active:scale-[0.98]`;

export const btnGhost = `${btnBase} bg-transparent text-text-secondary shadow-none hover:bg-bg-secondary hover:text-text-main active:scale-[0.98]`;

export const btnDanger = `${btnBase} bg-error text-white hover:brightness-110 hover:shadow-md active:scale-[0.98]`;

export const btnLink = `inline-flex items-center gap-1.5 text-sm font-semibold text-primary ${transition} hover:text-primary-hover hover:underline underline-offset-4`;

export const linkBack = btnLink;

/* Tables */
export const tableWrap = "overflow-x-auto rounded-2xl border border-border bg-surface shadow-card";

export const table = "min-w-full divide-y divide-border text-sm";

export const tableHead = "bg-bg-secondary/60";

export const tableHeadCell = "px-5 py-3.5 text-start text-xs font-semibold uppercase tracking-wider text-text-muted";

export const tableRow = `${transition} hover:bg-primary-soft/50`;

export const tableCell = "px-5 py-4 text-text-main";

/* Alerts */
export const alertBase = "rounded-xl border px-4 py-3 text-sm";
export const alertSuccess = `${alertBase} border-success/30 bg-success/10 text-success`;
export const alertWarning = `${alertBase} border-warning/30 bg-warning/10 text-warning`;
export const alertError = `${alertBase} border-error/30 bg-error/10 text-error`;

/* Hero / marketing */
export const heroSection =
  "relative overflow-hidden border-b border-border bg-[image:var(--gradient-hero)] px-4 py-20 sm:px-6 sm:py-28";

export const heroBadge =
  "inline-flex rounded-full border border-primary/20 bg-primary-soft px-4 py-1 text-sm font-semibold text-primary";

export const featureCard = `${cardInteractive} p-6 sm:p-8`;

export const featureIconWrap = (tone: "primary" | "accent" | "secondary" = "primary") => {
  const tones = {
    primary: "bg-primary-soft text-primary ring-1 ring-primary/20",
    accent: "bg-accent-soft text-accent ring-1 ring-accent/20",
    secondary: "bg-secondary-soft text-secondary ring-1 ring-secondary/20",
  };
  return `flex h-14 w-14 items-center justify-center rounded-2xl ${tones[tone]} transition-transform duration-300 group-hover:scale-110`;
};

/* Auth pages */
export const loginPageShell = "login-page-shell relative flex min-h-[calc(100dvh-3.5rem)] flex-col items-center justify-center overflow-hidden px-4 py-10 sm:min-h-[calc(100dvh-4rem)] sm:py-14";

export const loginCard =
  "login-card relative z-[1] w-full max-w-[420px] rounded-3xl border border-border/60 bg-surface/90 p-6 shadow-card backdrop-blur-xl sm:p-8";

export const loginLogoWrap = "login-logo-glow mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-bold text-white";

export const loginTitle = "text-center text-2xl font-bold tracking-tight text-text-main sm:text-3xl";

export const loginSubtitle = "mt-2 text-center text-sm leading-relaxed text-text-secondary";

export const loginDemoBox = "mt-6 rounded-2xl border border-border/80 bg-bg-secondary/50 p-4";

export const loginSubmitBtn =
  "login-submit-btn w-full rounded-xl bg-[image:var(--gradient-primary-btn)] py-3 text-sm font-semibold text-white shadow-glow transition-all duration-300 hover:brightness-110 hover:shadow-card-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50";

/** Shared with register page */
export const authShell = loginPageShell;

export const authCard = `${loginCard} mx-auto max-w-md animate-fade-in-up`;

/* Chart container */
export const chartCard = cardPadding;

/* Mobile nav panel */
export const mobileNavPanel = "border-t border-border bg-surface px-4 py-4 shadow-nav md:hidden";

/* Language switcher */
export const langSwitcher =
  "inline-flex items-center rounded-full border border-border bg-bg-secondary/80 p-1 shadow-sm";

export const langBtn = `rounded-full px-3 py-1.5 text-xs font-semibold text-text-secondary ${transition} hover:text-text-main focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40`;

export const langBtnActive = "bg-surface text-primary shadow-sm ring-1 ring-primary/20";

export const textError = "text-sm font-medium text-error";

export const headerMetaDivider = "text-text-muted";

export const sidebarIcon = "h-4 w-4 shrink-0 text-primary";

export const sidebarNavItemCollapsed = "justify-center px-2.5";

export const sidebarTooltip =
  "pointer-events-none absolute start-full top-1/2 z-[60] ms-2 hidden -translate-y-1/2 whitespace-nowrap rounded-xl border border-border bg-surface px-3 py-1.5 text-xs font-medium text-text-main opacity-0 shadow-card transition-all duration-200 group-hover:opacity-100 md:group-hover:block rtl:start-auto rtl:end-full rtl:ms-0 rtl:me-2";

/* Status badges */
export const badgeBase =
  "inline-flex items-center rounded-full px-3 py-0.5 text-xs font-semibold ring-1 backdrop-blur-sm";

export const statusBadgeStyles = {
  NEW: `${badgeBase} bg-primary-soft text-primary ring-primary/25`,
  IN_PROGRESS: `${badgeBase} bg-accent-soft text-accent ring-accent/25`,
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

export const sectionIconPrimary = "h-6 w-6 text-primary";
export const sectionIconWarning = "h-6 w-6 text-warning";

export const notificationItem = `${card} flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between`;
