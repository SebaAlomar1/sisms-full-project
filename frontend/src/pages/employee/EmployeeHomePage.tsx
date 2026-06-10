import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { ArrowRight, BookOpen, ClipboardPlus, Clock, LayoutDashboard } from "lucide-react";
import { useIncidentsRecent } from "../../api/hooks/useIncidents";
import { useDashboardSummary } from "../../api/hooks/useSystem";
import { DashboardCharts } from "../../components/analytics";
import { DashboardKpiGrid } from "../../components/dashboard/DashboardKpiGrid";
import { DashboardPageMotion, DashboardSectionMotion } from "../../components/dashboard/DashboardPageMotion";
import { PageHeader } from "../../components/layout/PageHeader";
import { ChartSkeletonGrid } from "../../components/ui/Skeleton";
import { useAppSelector } from "../../hooks/useAppSelector";
import { StatusBadge } from "../../components/common/StatusBadge";
import type { RoleDashboardSummary } from "../../types/dashboard";
import {
  btnPrimary,
  btnSecondary,
  cardPadding,
  dashIconSm,
  dashboardMetricLabel,
  dashboardMetricValue,
  dashboardMiniStatCard,
  dashboardMiniStatGrid,
  dashboardPageShell,
  dashboardQueueRow,
  dashboardSectionTitle,
  mutedText,
} from "../../theme/classes";

type IncidentRow = {
  id: number;
  title: string;
  status: string;
  createdAt: string;
};

export function EmployeeHomePage() {
  const { t } = useTranslation();
  const user = useAppSelector((s) => s.auth.user);
  const summary = useDashboardSummary();
  const s = summary.data as RoleDashboardSummary | undefined;
  const incidents = useIncidentsRecent<IncidentRow>(6);
  const rows = useMemo(() => incidents.data ?? [], [incidents.data]);
  const stats = useMemo(() => {
    const closedStatuses = new Set([
      "CLOSED",
      "RESOLVED",
      "COMPLETED",
      "CLOSED_WITHOUT_SOLUTION",
      "CANCELLED_BY_CITIZEN",
    ]);
    const byStatus = s?.byStatus ?? [];
    let closed = 0;
    let open = 0;
    for (const row of byStatus) {
      if (closedStatuses.has(row.status)) closed += row.count;
      else open += row.count;
    }
    return { total: s?.totalIncidents ?? 0, closed, open };
  }, [s]);

  return (
    <DashboardPageMotion className={dashboardPageShell}>
      <PageHeader
        title={t("employee.homeTitle")}
        lead={t("employee.homeLead", { role: t(`roles.${user?.role ?? "EMPLOYEE"}`) })}
        actions={
          <>
            <Link to="/employee/report" className={`${btnPrimary} gap-3`}>
              <ClipboardPlus className={dashIconSm} aria-hidden />
              {t("employee.reportIssue")}
              <ArrowRight className={`${dashIconSm} opacity-80 rtl:rotate-180`} aria-hidden />
            </Link>
            <Link to="/employee/incidents" className={`${btnSecondary} gap-3`}>
              <LayoutDashboard className={dashIconSm} aria-hidden />
              {t("employee.myIncidents")}
            </Link>
            <Link to="/employee/knowledge" className={`${btnSecondary} gap-3`}>
              <BookOpen className={dashIconSm} aria-hidden />
              {t("employee.knowledgeBase")}
            </Link>
          </>
        }
      />

      <DashboardSectionMotion>
        <DashboardKpiGrid loading={summary.isLoading} error={summary.isError ? summary.error : undefined} data={s} />
      </DashboardSectionMotion>

      <DashboardSectionMotion>
        <div className={dashboardMiniStatGrid}>
          <article className={dashboardMiniStatCard}>
            <p className={dashboardMetricLabel}>
              {t("employee.myReportsCount")}
            </p>
            <p className={dashboardMetricValue}>{stats.total}</p>
          </article>
          <article className={`${dashboardMiniStatCard} border-primary/40 bg-primary-soft/40`}>
            <p className={dashboardMetricLabel}>
              {t("employee.openReportsCount")}
            </p>
            <p className={`${dashboardMetricValue} text-primary`}>{stats.open}</p>
          </article>
          <article className={`${dashboardMiniStatCard} border-success/35 bg-success/10`}>
            <p className={dashboardMetricLabel}>
              {t("employee.closedReportsCount")}
            </p>
            <p className={`${dashboardMetricValue} text-success`}>{stats.closed}</p>
          </article>
        </div>
      </DashboardSectionMotion>

      <DashboardSectionMotion>
        <section className={cardPadding}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className={dashboardSectionTitle}>{t("employee.recentTimeline")}</h2>
            <Link to="/employee/report" className={`${btnPrimary} gap-3 text-sm`}>
              <ClipboardPlus className={dashIconSm} aria-hidden />
              {t("employee.reportIssue")}
            </Link>
          </div>
          <div className="mt-5 space-y-3">
            {rows.slice(0, 6).map((r) => (
              <Link key={r.id} to={`/employee/incidents/${r.id}`} className={dashboardQueueRow}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="min-w-0 text-base font-medium text-text-main">
                    {r.title}
                  </span>
                  <StatusBadge status={r.status} />
                </div>
                <p className={`mt-2 text-sm ${mutedText}`}>{new Date(r.createdAt).toLocaleString()}</p>
              </Link>
            ))}
            {!incidents.isLoading && rows.length === 0 ? (
              <div className="employee-recent-empty" role="status">
                <div className="employee-recent-empty__content">
                  <Clock className="employee-recent-empty__icon" aria-hidden />
                  <p className="employee-recent-empty__text">{t("employee.noReportsYet")}</p>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </DashboardSectionMotion>

      {summary.isLoading ? (
        <ChartSkeletonGrid />
      ) : s ? (
        <DashboardSectionMotion>
          <DashboardCharts scope="employee" byStatus={s.byStatus} trend14={s.trend14} showTechnicianBar={false} />
        </DashboardSectionMotion>
      ) : null}
    </DashboardPageMotion>
  );
}
