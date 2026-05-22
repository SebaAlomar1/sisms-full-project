import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, Home, LogIn, Menu, UserPlus, X } from "lucide-react";
import { useAppSelector } from "../../hooks/useAppSelector";
import { homePathForRole } from "../../utils/authPaths";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import { ThemeToggle } from "../theme/ThemeToggle";
import {
  brandMark,
  btnPrimary,
  headerFixedSpacer,
  iconBtn,
  mobileMenuBtn,
  publicHeader,
  publicNavActive,
  publicNavLink,
} from "../../theme/classes";

export function MainNav() {
  const { t } = useTranslation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useAppSelector((s) => s.auth.user);
  const token = useAppSelector((s) => s.auth.token);

  const dashboardHref = user ? homePathForRole(user.role) : "/login";

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `${publicNavLink} inline-flex w-full items-center gap-2 py-2.5 ${isActive ? publicNavActive : ""}`;

  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      <header className={publicHeader}>
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6">
          <Link
            to="/"
            className="flex min-w-0 items-center gap-2 text-base font-semibold tracking-tight text-text-main sm:text-lg"
          >
            <span className={brandMark} aria-hidden>
              S
            </span>
            <span className="truncate">SISMS</span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label={t("nav.main")}>
            <NavLink to="/" end className={linkClass}>
              <Home className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
              {t("nav.home")}
            </NavLink>
            <NavLink to="/kb" className={linkClass}>
              <BookOpen className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
              {t("nav.knowledge")}
            </NavLink>
            {token ? (
              <Link to={dashboardHref} className={btnPrimary}>
                {t("nav.dashboard")}
              </Link>
            ) : (
              <>
                <NavLink to="/login" className={linkClass}>
                  <LogIn className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                  {t("nav.signIn")}
                </NavLink>
                <NavLink to="/register" className={linkClass}>
                  <UserPlus className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                  {t("nav.register")}
                </NavLink>
              </>
            )}
          </nav>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <ThemeToggle />
            <button
              type="button"
              className={`${mobileMenuBtn} md:hidden`}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              onClick={() => setMobileOpen((o) => !o)}
            >
              {mobileOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </div>
      </header>
      <div className={headerFixedSpacer} aria-hidden />

      <AnimatePresence>
        {mobileOpen ? (
          <>
            <motion.button
              type="button"
              key="nav-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[60] bg-text-main/40 backdrop-blur-md md:hidden"
              aria-label={t("nav.closeMenu")}
              onClick={() => setMobileOpen(false)}
            />
            <motion.nav
              id="mobile-nav-drawer"
              key="nav-drawer"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="fixed start-3 end-3 top-[3.75rem] z-[70] max-h-[calc(100dvh-4.5rem)] overflow-y-auto rounded-xl border border-border bg-surface/95 p-3 shadow-card backdrop-blur-xl sm:start-auto sm:end-6 sm:top-20 sm:w-72 md:hidden"
              aria-label={t("nav.main")}
            >
              <div className="mb-3 flex items-center justify-between border-b border-border pb-3 md:hidden">
                <span className="text-sm font-semibold text-text-main">{t("nav.main")}</span>
                <button
                  type="button"
                  className={iconBtn}
                  onClick={() => setMobileOpen(false)}
                  aria-label={t("nav.closeMenu")}
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>
              <div className="mb-3 flex gap-2 border-b border-border pb-3 sm:hidden">
                <LanguageSwitcher />
              </div>
              <div className="flex flex-col gap-0.5">
                <NavLink to="/" end onClick={() => setMobileOpen(false)} className={linkClass}>
                  <Home className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                  {t("nav.home")}
                </NavLink>
                <NavLink to="/kb" onClick={() => setMobileOpen(false)} className={linkClass}>
                  <BookOpen className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                  {t("nav.knowledge")}
                </NavLink>
                {token ? (
                  <Link
                    to={dashboardHref}
                    onClick={() => setMobileOpen(false)}
                    className={`${btnPrimary} mt-2 w-full justify-center`}
                  >
                    {t("nav.dashboard")}
                  </Link>
                ) : (
                  <>
                    <NavLink to="/login" onClick={() => setMobileOpen(false)} className={linkClass}>
                      <LogIn className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                      {t("nav.signIn")}
                    </NavLink>
                    <NavLink to="/register" onClick={() => setMobileOpen(false)} className={linkClass}>
                      <UserPlus className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
                      {t("nav.register")}
                    </NavLink>
                  </>
                )}
              </div>
            </motion.nav>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
