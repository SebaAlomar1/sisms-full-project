import { useTranslation } from "react-i18next";
import { BookOpen, ClipboardPlus, LayoutDashboard, ListTodo } from "lucide-react";
import { DashboardLayout } from "../components/layout/DashboardLayout";

export function EmployeeLayout() {
  const { t } = useTranslation();

  return (
    <DashboardLayout
      sidebarId="employee-sidebar"
      brandLabel={t("employee.brand")}
      BrandIcon={LayoutDashboard}
      navSections={[
        {
          items: [
        { to: "/employee", icon: LayoutDashboard, label: t("employee.navDashboard"), end: true },
        { to: "/employee/report", icon: ClipboardPlus, label: t("employee.navReport") },
        { to: "/employee/incidents", icon: ListTodo, label: t("employee.navIncidents") },
        { to: "/employee/knowledge", icon: BookOpen, label: t("employee.navKb") },
          ],
        },
      ]}
    />
  );
}
