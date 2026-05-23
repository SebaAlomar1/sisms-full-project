import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  PanelLeft,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../../hooks/useAppSelector";
import { logout } from "../../store/authSlice";
import {
  toggleSidebar,
  toggleSidebarCollapsed,
  setSidebarOpen,
} from "../../store/uiSlice";
import {
  glassHeader,
  logoutBtn,
  headerMetaDivider,
  headerUserMeta,
  iconBtn,
  navLink,
  navLinkActive,
  navLinkIcon,
  navLinkIconActive,
  aside,
  shellDashboard,
  sidebarNavItemCollapsed,
  sidebarTooltip,
} from "../../theme/classes";
import { LanguageSwitcher } from "../i18n/LanguageSwitcher";
import { ThemeToggle } from "../theme/ThemeToggle";
import { RealtimeShell } from "../realtime/RealtimeLayouts";
import { NotificationBell } from "../notifications/NotificationBell";
import { PageTransition } from "../motion/PageTransition";

export type DashboardNavItem = {
  to: string;
  icon: LucideIcon;
  label: string;
  end?: boolean;
};

type DashboardLayoutProps = {
  sidebarId: string;
  brandLabel: string;
  BrandIcon: LucideIcon;
  navItems: DashboardNavItem[];
};

const SIDEBAR_EXPANDED = 224;
const SIDEBAR_COLLAPSED = 72;

export function DashboardLayout({
  sidebarId,
  brandLabel,
  BrandIcon,
  navItems,
}: DashboardLayoutProps) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const mobileOpen = useAppSelector((s) => s.ui.sidebarOpen);
  const collapsed = useAppSelector((s) => s.ui.sidebarCollapsed);
  const user = useAppSelector((s) => s.auth.user);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const onChange = () => {
      setIsMobile(mq.matches);
      if (mq.matches) {
        dispatch(setSidebarOpen(false));
      }
    };
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [dispatch]);

  const desktopWidth = collapsed ? SIDEBAR_COLLAPSED : SIDEBAR_EXPANDED;
  const isRtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  const hiddenX = isRtl ? SIDEBAR_EXPANDED : -SIDEBAR_EXPANDED;
  const iconOnlySidebar = collapsed && !mobileOpen;
  const sidebarWidthPx = isMobile ? 0 : desktopWidth;

  return (
    <RealtimeShell>
      <div
        className={`app-mesh dashboard-shell flex ${shellDashboard}`}
        style={{ "--dash-sidebar-w": `${sidebarWidthPx}px` } as React.CSSProperties}
      >
        <AnimatePresence>
          {mobileOpen ? (
            <motion.button
              type="button"
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-text-main/30 backdrop-blur-[2px] md:hidden"
              aria-label={t("employee.menuCollapse")}
              onClick={() => dispatch(setSidebarOpen(false))}
            />
          ) : null}
        </AnimatePresence>

        <motion.aside
          id={sidebarId}
          aria-label={brandLabel}
          data-sidebar-collapsed={iconOnlySidebar ? "true" : "false"}
          className={`fixed inset-y-0 start-0 z-50 flex shrink-0 flex-col ${aside} md:static md:z-auto`}
          initial={false}
          animate={{
            width: isMobile ? SIDEBAR_EXPANDED : desktopWidth,
            x: isMobile && !mobileOpen ? hiddenX : 0,
          }}
          transition={{ type: "spring", stiffness: 420, damping: 36 }}
        >
          <div
            className={`flex h-14 shrink-0 items-center border-b border-border ${iconOnlySidebar ? "justify-center px-0" : "px-3"}`}
          >
            <span
              className={`inline-flex items-center text-sm font-semibold text-text-main ${iconOnlySidebar ? "justify-center" : "min-w-0 gap-2"}`}
            >
              <BrandIcon className="h-5 w-5 shrink-0 text-primary" aria-hidden />
              {!iconOnlySidebar ? (
                <span className="sidebar-brand-label truncate">{brandLabel}</span>
              ) : null}
            </span>
          </div>
          <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden p-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={iconOnlySidebar ? item.label : undefined}
                onClick={() => {
                  if (window.matchMedia("(max-width: 767px)").matches) {
                    dispatch(setSidebarOpen(false));
                  }
                }}
                className={({ isActive }) =>
                  `${navLink} group relative ${iconOnlySidebar ? sidebarNavItemCollapsed : ""} ${isActive ? navLinkActive : ""}`
                }
              >
                {({ isActive }) => (
                  <>
                    <item.icon
                      className={isActive ? navLinkIconActive : navLinkIcon}
                      aria-hidden
                    />
                    {!iconOnlySidebar ? (
                      <span className="sidebar-nav-label truncate">{item.label}</span>
                    ) : null}
                    {iconOnlySidebar ? (
                      <span className={sidebarTooltip} role="tooltip">
                        {item.label}
                      </span>
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </motion.aside>

        <div className="dashboard-content flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden pt-14">
          <header className={glassHeader}>
            <button
              type="button"
              className={`${iconBtn} md:hidden`}
              onClick={() => dispatch(toggleSidebar())}
              aria-expanded={mobileOpen}
              aria-controls={sidebarId}
              aria-label={mobileOpen ? t("employee.menuCollapse") : t("employee.menuToggle")}
            >
              {mobileOpen ? (
                <PanelLeftClose className="h-5 w-5" aria-hidden />
              ) : (
                <PanelLeftOpen className="h-5 w-5" aria-hidden />
              )}
            </button>
            <button
              type="button"
              className={`${iconBtn} hidden md:inline-flex`}
              onClick={() => dispatch(toggleSidebarCollapsed())}
              aria-expanded={!collapsed}
              aria-controls={sidebarId}
              aria-label={collapsed ? t("employee.menuExpand") : t("employee.menuCollapse")}
            >
              {collapsed ? (
                <PanelLeft className="h-5 w-5" aria-hidden />
              ) : (
                <PanelLeftClose className="h-5 w-5" aria-hidden />
              )}
            </button>
            <div className={`${headerUserMeta} hidden min-w-0 sm:block`}>
              <span className="truncate">{user?.email}</span>
              <span className={headerMetaDivider}> · </span>
              <span>{user?.role}</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <NotificationBell />
              <LanguageSwitcher />
              <ThemeToggle />
              <button
                type="button"
                className={logoutBtn}
                aria-label={t("employee.logout")}
                onClick={() => dispatch(logout())}
              >
                <LogOut className="h-4 w-4" aria-hidden />
                <span className="hidden sm:inline">{t("employee.logout")}</span>
              </button>
            </div>
          </header>
          <main
            id="main-content"
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6"
            tabIndex={-1}
          >
            <PageTransition>
              <Outlet />
            </PageTransition>
          </main>
        </div>
      </div>
    </RealtimeShell>
  );
}
