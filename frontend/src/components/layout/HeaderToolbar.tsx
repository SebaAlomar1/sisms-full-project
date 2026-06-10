import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LogOut, UserRound } from "lucide-react";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import { ThemeToggle } from "../theme/ThemeToggle";
import { NotificationBell } from "../notifications/NotificationBell";

type HeaderToolbarProps = {
  variant: "public" | "dashboard";
  showNotifications?: boolean;
  accountHref?: string | null;
  onLogout?: () => void;
  userDisplayName?: string;
  menuButton?: ReactNode;
  leading?: ReactNode;
};

function HeaderDivider({ className = "" }: { className?: string }) {
  return <span className={`header-bar__divider ${className}`.trim()} aria-hidden />;
}

export function HeaderToolbar({
  variant,
  showNotifications = false,
  accountHref = null,
  onLogout,
  userDisplayName,
  menuButton,
  leading,
}: HeaderToolbarProps) {
  const { t } = useTranslation();
  const isDashboard = variant === "dashboard";
  const showAccountGroup = isDashboard || showNotifications || Boolean(accountHref);
  const showUserChip = isDashboard && userDisplayName;

  return (
    <div className={`header-bar ${isDashboard ? "header-bar--dashboard" : "header-bar--public"}`}>
      {leading ? <div className="header-bar__leading site-header__tools-mobile">{leading}</div> : null}
      {isDashboard ? <div className="header-bar__spacer" aria-hidden /> : null}

      <div className="header-bar__actions">
        {showAccountGroup ? (
          <>
            <div className="header-bar__group header-bar__group--alerts">
              {showNotifications ? (
                <NotificationBell buttonClassName="site-header__icon-btn site-header__icon-btn--round" />
              ) : null}
              {!isDashboard && accountHref ? (
                <Link
                  to={accountHref}
                  className="site-header__icon-btn site-header__icon-btn--round hidden sm:inline-flex"
                  aria-label={t("nav.account")}
                  title={t("nav.account")}
                >
                  <UserRound aria-hidden />
                </Link>
              ) : null}
            </div>
            <HeaderDivider className="header-bar__divider--hide-xs" />
          </>
        ) : null}

        <div className="header-bar__group header-bar__group--prefs">
          <LanguageSwitcher variant="header" />
          <ThemeToggle
            className="site-header__icon-btn site-header__icon-btn--round"
            aria-label={t("nav.settings")}
            title={t("nav.settings")}
          />
        </div>

        {isDashboard ? (
          <>
            <HeaderDivider />
            <div className="header-bar__group header-bar__group--account">
              {showUserChip ? (
                <div className="dashboard-user-chip flex items-center gap-2 rounded-xl border py-1 pe-2.5 ps-1">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[image:var(--gradient-brand)] text-xs font-bold text-[color:var(--on-primary)] shadow-sm">
                    {userDisplayName.charAt(0).toUpperCase()}
                  </span>
                  <span className="hidden min-w-0 md:block">
                    <span className="dashboard-user-chip-name block max-w-[9rem] truncate text-sm font-semibold">
                      {userDisplayName}
                    </span>
                  </span>
                </div>
              ) : null}
              {onLogout ? (
                <button
                  type="button"
                  className="site-header__icon-btn site-header__icon-btn--round text-[color:var(--header-text)]"
                  aria-label={t("employee.logout")}
                  onClick={onLogout}
                >
                  <LogOut aria-hidden />
                </button>
              ) : null}
            </div>
          </>
        ) : null}

        {menuButton ? (
          <>
            <HeaderDivider className="header-bar__divider--menu lg:hidden" />
            <div className="header-bar__group header-bar__group--menu lg:hidden">{menuButton}</div>
          </>
        ) : null}
      </div>
    </div>
  );
}
