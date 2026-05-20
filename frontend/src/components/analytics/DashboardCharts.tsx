import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useHtmlDarkClass } from "../../hooks/useHtmlDarkClass";
import { palette } from "../../theme/colors";
import { chartCard, mutedText, sectionTitle } from "../../theme/classes";
import { colorForStatus } from "./statusColors";
import type { DayCountRow, StatusCountRow, TechnicianPerfRow } from "../../types/dashboard";

type Scope = "admin" | "employee" | "technician";

export type DashboardChartsProps = {
  scope: Scope;
  byStatus: StatusCountRow[];
  trend14: DayCountRow[];
  technicianPerformance?: TechnicianPerfRow[];
  /** When false, hide technician workload bar chart (e.g. role summaries). */
  showTechnicianBar?: boolean;
};

function chartPalette(isDark: boolean) {
  const t = isDark ? palette.dark : palette.light;
  return {
    tick: t.textSecondary,
    grid: t.border,
    tooltipBg: t.surface,
    tooltipBorder: t.border,
    tooltipLabel: t.textMain,
    line: palette.primary,
    lineDot: palette.accent,
    barAssigned: palette.primary,
    barResolved: palette.success,
  };
}

export function DashboardCharts({
  scope,
  byStatus,
  trend14,
  technicianPerformance = [],
  showTechnicianBar = false,
}: DashboardChartsProps) {
  const { t, i18n } = useTranslation();
  const isDark = useHtmlDarkClass();
  const c = useMemo(() => chartPalette(isDark), [isDark]);

  const pieData = useMemo(
    () => byStatus.map((row) => ({ name: row.status, value: row.count, status: row.status })),
    [byStatus]
  );

  const scopeLabel =
    scope === "admin"
      ? t("analytics.scopeAdmin")
      : scope === "employee"
        ? t("analytics.scopeEmployee")
        : t("analytics.scopeTech");

  const formatDay = (day: string) => {
    const d = new Date(`${day}T12:00:00Z`);
    return d.toLocaleDateString(i18n.language, { month: "short", day: "numeric" });
  };

  const statusLabel = (status: string) =>
    t(`analytics.statusLabels.${status}`, { defaultValue: status.replaceAll("_", " ") });

  const techRows = useMemo(() => {
    const sorted = [...technicianPerformance].sort((a, b) => b.assigned - a.assigned);
    return sorted.slice(0, 10).map((r) => ({
      name: r.fullName,
      assigned: r.assigned,
      resolved: r.resolved,
    }));
  }, [technicianPerformance]);

  const hasPie = pieData.some((d) => d.value > 0);
  const hasLine = trend14.some((d) => d.count > 0);
  const hasBar = showTechnicianBar && techRows.length > 0;

  return (
    <section className="space-y-6" aria-label={t("analytics.sectionTitle")}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className={sectionTitle}>{t("analytics.sectionTitle")}</h2>
        <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{scopeLabel}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className={chartCard}>
          <h3 className="mb-3 text-sm font-semibold text-text-main">{t("analytics.statusTitle")}</h3>
          {hasPie ? (
            <div className="h-[260px] w-full min-h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={2}
                    stroke="transparent"
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.status} fill={colorForStatus(entry.status)} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: c.tooltipBg,
                      border: `1px solid ${c.tooltipBorder}`,
                      borderRadius: 8,
                      color: c.tooltipLabel,
                    }}
                    formatter={(value: number | string, _n, p) => [
                      value,
                      statusLabel(String(p.payload?.status ?? p.payload?.name ?? "")),
                    ]}
                  />
                  <Legend formatter={(value) => statusLabel(String(value))} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className={mutedText}>{t("analytics.emptyStatus")}</p>
          )}
        </div>

        <div className={chartCard}>
          <h3 className="mb-3 text-sm font-semibold text-text-main">{t("analytics.trendTitle")}</h3>
          {hasLine ? (
            <div className="h-[260px] w-full min-h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend14} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={c.grid} vertical={false} />
                  <XAxis
                    dataKey="day"
                    tick={{ fill: c.tick, fontSize: 11 }}
                    tickFormatter={formatDay}
                    interval="preserveStartEnd"
                  />
                  <YAxis allowDecimals={false} tick={{ fill: c.tick, fontSize: 11 }} width={36} />
                  <Tooltip
                    contentStyle={{
                      background: c.tooltipBg,
                      border: `1px solid ${c.tooltipBorder}`,
                      borderRadius: 8,
                      color: c.tooltipLabel,
                    }}
                    formatter={(value: number | string) => [value, t("analytics.createdCount")]}
                    labelFormatter={(label) => formatDay(String(label))}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="count"
                    name={t("analytics.createdCount")}
                    stroke={c.line}
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: c.lineDot, strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className={mutedText}>{t("analytics.emptyTrend")}</p>
          )}
        </div>
      </div>

      {hasBar ? (
        <div className={chartCard}>
          <h3 className="mb-3 text-sm font-semibold text-text-main">{t("analytics.techWorkloadTitle")}</h3>
          <div className="h-[280px] w-full min-h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={techRows} layout="vertical" margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={c.grid} horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fill: c.tick, fontSize: 11 }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tick={{ fill: c.tick, fontSize: 11 }}
                  interval={0}
                />
                <Tooltip
                  contentStyle={{
                    background: c.tooltipBg,
                    border: `1px solid ${c.tooltipBorder}`,
                    borderRadius: 8,
                    color: c.tooltipLabel,
                  }}
                />
                <Legend />
                <Bar dataKey="assigned" name={t("analytics.assignedSeries")} fill={c.barAssigned} radius={[0, 4, 4, 0]} />
                <Bar dataKey="resolved" name={t("analytics.resolvedSeries")} fill={c.barResolved} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      ) : null}
    </section>
  );
}
