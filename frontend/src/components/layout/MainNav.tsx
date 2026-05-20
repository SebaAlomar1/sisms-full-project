import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BookOpen, Home, LogIn, Menu, UserPlus, X } from "lucide-react";
import { useAppSelector } from "../../hooks/useAppSelector";
import { homePathForRole } from "../../utils/authPaths";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import { ThemeToggle } from "../theme/ThemeToggle";
import {
  brandMark,
  btnPrimary,
  mobileMenuBtn,
  mobileNavPanel,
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
    `${publicNavLink} inline-flex items-center gap-2 ${isActive ? publicNavActive : ""}`;

  return (
    <header className={publicHeader}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-2 text-lg font-semibold tracking-tight text-text-main"
          >
            <span className={brandMark} aria-hidden>
              S
            </span>
            <span className="hidden sm:inline">SISMS</span>
          </Link>
        </div>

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

        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeToggle />
          <button
            type="button"
            className={mobileMenuBtn}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? t("nav.closeMenu") : t("nav.openMenu")}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div id="mobile-nav" className={mobileNavPanel}>
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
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
                className={`${btnPrimary} flex items-center gap-2`}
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
        </div>
      ) : null}
    </header>
  );
}
