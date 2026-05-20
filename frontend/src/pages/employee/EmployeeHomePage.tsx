import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, BookOpen, ClipboardPlus, LayoutDashboard } from "lucide-react";
import { useDashboardSummary } from "../../api/hooks/useSystem";
import { DashboardCharts } from "../../components/analytics";
import { useAppSelector } from "../../hooks/useAppSelector";
import { formatApiError } from "../../utils/formatApiError";
import type { RoleDashboardSummary } from "../../types/dashboard";
import {
  btnPrimary,
  btnSecondary,
  kpiCard,
  kpiLabel,
  kpiValue,
  mutedText,
  pageLead,
  pageTitle,
  textError,
} from "../../theme/classes";

export function EmployeeHomePage() {
  const { t } = useTranslation();
  const user = useAppSelector((s) => s.auth.user);
  const summary = useDashboardSummary();
  const s = summary.data as RoleDashboardSummary | undefined;

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <h1 className={pageTitle}>{t("employee.homeTitle")}</h1>
        <p className={pageLead}>{t("employee.homeLead", { role: user?.role ?? "EMPLOYEE" })}</p>
        <div className="flex flex-wrap gap-3">
          <Link to="/employee/report" className={`${btnPrimary} gap-2`}>
            <ClipboardPlus className="h-4 w-4 shrink-0" aria-hidden />
            {t("employee.reportIssue")}
            <ArrowRight className="h-4 w-4 shrink-0 opacity-80 rtl:rotate-180" aria-hidden />
          </Link>
          <Link to="/employee/incidents" className={`${btnSecondary} gap-2`}>
            <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden />
            {t("employee.myIncidents")}
          </Link>
          <Link to="/employee/knowledge" className={`${btnSecondary} gap-2`}>
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden />
            {t("employee.knowledgeBase")}
          </Link>
        </div>
      </div>

      <section className="space-y-3">
        {summary.isLoading ? <p className={mutedText}>{t("analytics.loading")}</p> : null}
        {summary.isError ? (
          <p className={textError}>{t("analytics.failed", { message: formatApiError(summary.error, t) })}</p>
        ) : null}
        {s ? (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className={kpiCard}>
              <p className={kpiLabel}>{t("admin.totalIncidents")}</p>
              <p className={kpiValue}>{s.totalIncidents}</p>
            </div>
            <div className={kpiCard}>
              <p className={kpiLabel}>{t("admin.slaEscalations")}</p>
              <p className={kpiValue}>{s.slaBreaches}</p>
            </div>
            <div className={kpiCard}>
              <p className={kpiLabel}>{t("admin.avgResolution")}</p>
              <p className={kpiValue}>
                {s.averageResolutionHours == null ? "—" : s.averageResolutionHours.toFixed(1)}
              </p>
            </div>
          </div>
        ) : null}
      </section>

      {s ? (
        <DashboardCharts scope="employee" byStatus={s.byStatus} trend14={s.trend14} showTechnicianBar={false} />
      ) : null}
    </div>
  );
}
