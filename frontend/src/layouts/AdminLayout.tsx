import { NavLink, Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  ListTodo,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Shield,
  Users,
  BookMarked,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { logout } from "../store/authSlice";
import { toggleSidebar } from "../store/uiSlice";
import {
  aside,
  asideHeader,
  headerBar,
  headerMetaDivider,
  headerUserMeta,
  logoutBtn,
  mobileMenuBtn,
  navLink,
  navLinkActive,
  shell,
  sidebarIcon,
} from "../theme/layoutClasses";
import { LanguageSwitcher } from "../components/i18n/LanguageSwitcher";
import { ThemeToggle } from "../components/theme/ThemeToggle";
import { RealtimeShell } from "../components/realtime/RealtimeLayouts";

export function AdminLayout() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const open = useAppSelector((s) => s.ui.sidebarOpen);
  const user = useAppSelector((s) => s.auth.user);

  return (
    <RealtimeShell>
    <div className={`flex ${shell}`}>
      <aside
        id="admin-sidebar"
        className={`${aside} transition-[width] md:w-56 ${open ? "w-56" : "w-0 overflow-hidden md:overflow-visible"} `}
        aria-label={t("admin.brand")}
      >
        <div className={asideHeader}>
          <span className="inline-flex items-center gap-2">
            <Shield className={sidebarIcon} aria-hidden />
            {t("admin.brand")}
          </span>
        </div>
        <nav className="space-y-1 p-3">
          <NavLink to="/admin" end className={({ isActive }) => `${navLink} ${isActive ? navLinkActive : ""}`}>
            <LayoutDashboard className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
            {t("admin.navAnalytics")}
          </NavLink>
          <NavLink to="/admin/incidents" className={({ isActive }) => `${navLink} ${isActive ? navLinkActive : ""}`}>
            <ListTodo className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
            {t("admin.navIncidents")}
          </NavLink>
          <NavLink to="/admin/technicians" className={({ isActive }) => `${navLink} ${isActive ? navLinkActive : ""}`}>
            <Users className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
            {t("admin.navUsers")}
          </NavLink>
          <NavLink to="/admin/sla" className={({ isActive }) => `${navLink} ${isActive ? navLinkActive : ""}`}>
            <Settings className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
            {t("admin.navSla")}
          </NavLink>
          <NavLink to="/admin/kb/approval" className={({ isActive }) => `${navLink} ${isActive ? navLinkActive : ""}`}>
            <BookMarked className="h-4 w-4 shrink-0 opacity-80" aria-hidden />
            {t("admin.navKb")}
          </NavLink>
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className={headerBar}>
          <button
            type="button"
            className={mobileMenuBtn}
            onClick={() => dispatch(toggleSidebar())}
            aria-expanded={open}
            aria-controls="admin-sidebar"
            aria-label={open ? t("employee.menuCollapse") : t("employee.menuToggle")}
          >
            {open ? <PanelLeftClose className="h-5 w-5" aria-hidden /> : <PanelLeftOpen className="h-5 w-5" aria-hidden />}
          </button>
          <div className={headerUserMeta}>
            <span className="truncate">{user?.email}</span>
            <span className={headerMetaDivider}> · </span>
            <span>{user?.role}</span>
          </div>
          <div className="flex shrink-0 items-center gap-2">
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
        <main id="main-content" className="flex-1 p-6" tabIndex={-1}>
          <Outlet />
        </main>
      </div>
    </div>
    </RealtimeShell>
  );
}
