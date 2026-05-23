import { useTranslation } from "react-i18next";
import {
  BookMarked,
  ClipboardList,
  LayoutDashboard,
  ListTodo,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { DashboardLayout } from "../components/layout/DashboardLayout";

export function AdminLayout() {
  const { t } = useTranslation();

  return (
    <DashboardLayout
      sidebarId="admin-sidebar"
      brandLabel={t("admin.brand")}
      BrandIcon={Shield}
      navItems={[
        { to: "/admin", icon: LayoutDashboard, label: t("admin.navAnalytics"), end: true },
        { to: "/admin/incidents", icon: ListTodo, label: t("admin.navIncidents") },
        { to: "/admin/audit", icon: ClipboardList, label: t("admin.navAudit") },
        { to: "/admin/users", icon: Users, label: t("admin.navUsers") },
        { to: "/admin/sla", icon: Settings, label: t("admin.navSla") },
        { to: "/admin/kb/approval", icon: BookMarked, label: t("admin.navKb") },
      ]}
    />
  );
}
