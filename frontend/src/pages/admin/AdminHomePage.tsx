import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useDashboard } from "../../api/hooks/useSystem";
import { useIncidentsRecent } from "../../api/hooks/useIncidents";
import { DepartmentPerformanceChart } from "../../components/analytics/DepartmentPerformanceChart";
import { TechnicianWorkloadChart } from "../../components/analytics/TechnicianWorkloadChart";
import { DashboardKpiGrid } from "../../components/dashboard/DashboardKpiGrid";
import { DashboardPageMotion, DashboardSectionMotion } from "../../components/dashboard/DashboardPageMotion";
import { IncidentsOverviewChart } from "../../components/dashboard/IncidentsOverviewChart";
import { SlaSummaryWidget } from "../../components/dashboard/SlaSummaryWidget";
import { StatusOverviewWidget } from "../../components/dashboard/StatusOverviewWidget";
import { dashboardGridGap, dashboardPageShell } from "../../theme/classes";
import type { AdminDashboardPayload } from "../../types/dashboard";

type IncidentRow = {
  id: number;
  title: string;
  status: string;
  createdAt: string;
  resolvedAt?: string | null;
  category?: { name: string };
};

export function AdminHomePage() {
  const { t } = useTranslation();
  const dash = useDashboard();
  const incidentsQuery = useIncidentsRecent<IncidentRow>(100);

  const d = dash.data as AdminDashboardPayload | undefined;
  const incidents = useMemo(() => incidentsQuery.data ?? [], [incidentsQuery.data]);

  const kpiData = d
    ? {
        totalIncidents: d.totalIncidents,
        slaBreaches: d.slaBreaches,
        averageResolutionHours: d.averageResolutionHours,
        byStatus: d.byStatus ?? [],
      }
    : undefined;

  return (
    <DashboardPageMotion className={dashboardPageShell}>
      <p className="text-sm font-medium text-text-secondary lg:hidden">
        {t("admin.homeLead")}
      </p>

      <DashboardSectionMotion>
        <DashboardKpiGrid
          loading={dash.isLoading}
          error={dash.isError ? dash.error : undefined}
          data={kpiData}
        />
      </DashboardSectionMotion>

      <DashboardSectionMotion>
        <div className={`grid grid-cols-1 lg:grid-cols-3 ${dashboardGridGap}`}>
          <div className="min-w-0 lg:col-span-2">
            <IncidentsOverviewChart incidents={incidents} />
          </div>
          {d ? <StatusOverviewWidget byStatus={d.byStatus ?? []} /> : null}
        </div>
      </DashboardSectionMotion>

      {d ? (
        <DashboardSectionMotion>
          <div className={`grid grid-cols-1 gap-6 lg:grid-cols-2 ${dashboardGridGap}`}>
            <DepartmentPerformanceChart rows={d.byDepartment ?? []} />
            <TechnicianWorkloadChart rows={d.technicianPerformance ?? []} />
          </div>
        </DashboardSectionMotion>
      ) : null}

      {d ? (
        <DashboardSectionMotion>
          <div className="max-w-md">
            <SlaSummaryWidget
              totalIncidents={d.totalIncidents}
              slaBreaches={d.slaBreaches}
              averageResolutionHours={d.averageResolutionHours}
              trend14={d.trend14 ?? []}
            />
          </div>
        </DashboardSectionMotion>
      ) : null}
    </DashboardPageMotion>
  );
}
