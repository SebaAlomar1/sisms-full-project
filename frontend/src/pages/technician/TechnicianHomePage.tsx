import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowRight, ListTodo } from "lucide-react";
import { useDashboardSummary } from "../../api/hooks/useSystem";
import { DashboardCharts } from "../../components/analytics";
import { formatApiError } from "../../utils/formatApiError";
import type { RoleDashboardSummary } from "../../types/dashboard";
import { btnPrimary, kpiCard, kpiLabel, kpiValue, mutedText, pageLead, pageTitle, textError } from "../../theme/classes";

export function TechnicianHomePage() {
  const { t } = useTranslation();
  const summary = useDashboardSummary();
  const s = summary.data as RoleDashboardSummary | undefined;

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <h1 className={pageTitle}>{t("tech.homeTitle")}</h1>
        <p className={pageLead}>{t("tech.homeLead")}</p>
        <Link to="/tech/incidents" className={`${btnPrimary} gap-2`}>
          <ListTodo className="h-4 w-4 shrink-0" aria-hidden />
          {t("tech.openIncidents")}
          <ArrowRight className="h-4 w-4 shrink-0 opacity-80 rtl:rotate-180" aria-hidden />
        </Link>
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

      {s ? <DashboardCharts scope="technician" byStatus={s.byStatus} trend14={s.trend14} showTechnicianBar={false} /> : null}
    </div>
  );
}
