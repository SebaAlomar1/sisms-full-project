import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { BarChart3, Bell, Check, ListTodo } from "lucide-react";
import { useDashboard, useMarkNotificationRead, useNotifications } from "../../api/hooks/useSystem";
import { DashboardCharts } from "../../components/analytics";
import { formatApiError } from "../../utils/formatApiError";
import type { AdminDashboardPayload } from "../../types/dashboard";
import {
  btnLink,
  btnPrimary,
  btnSecondary,
  kpiCard,
  kpiLabel,
  kpiValue,
  mutedText,
  notificationItem,
  pageLead,
  pageTitle,
  sectionIconPrimary,
  sectionIconWarning,
  sectionTitle,
  table,
  tableCell,
  tableHead,
  tableHeadCell,
  tableRow,
  tableWrap,
  textError,
} from "../../theme/classes";

type NotificationRow = {
  id: number;
  message: string;
  createdAt: string;
  type: string;
  incident?: { id: number; title: string } | null;
};

export function AdminHomePage() {
  const { t } = useTranslation();
  const dash = useDashboard();
  const notes = useNotifications();
  const markRead = useMarkNotificationRead();

  const d = dash.data as AdminDashboardPayload | undefined;
  const notifications = (notes.data ?? []) as NotificationRow[];

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className={pageTitle}>{t("admin.homeTitle")}</h1>
        <p className={pageLead}>{t("admin.homeLead")}</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/admin/incidents" className={`${btnPrimary} gap-2`}>
          <ListTodo className="h-4 w-4 shrink-0" aria-hidden />
          {t("admin.viewIncidents")}
        </Link>
      </div>

      <section className="space-y-3">
        <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
          <BarChart3 className={sectionIconPrimary} aria-hidden />
          {t("admin.overview")}
        </h2>
        {dash.isLoading ? <p className={mutedText}>{t("admin.loadingDash")}</p> : null}
        {dash.isError ? (
          <p className={textError}>{t("admin.dashError", { message: formatApiError(dash.error, t) })}</p>
        ) : null}
        {d ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className={kpiCard}>
              <p className={kpiLabel}>{t("admin.totalIncidents")}</p>
              <p className={kpiValue}>{d.totalIncidents}</p>
            </div>
            <div className={kpiCard}>
              <p className={kpiLabel}>{t("admin.slaEscalations")}</p>
              <p className={kpiValue}>{d.slaBreaches}</p>
            </div>
            <div className={kpiCard}>
              <p className={kpiLabel}>{t("admin.avgResolution")}</p>
              <p className={kpiValue}>
                {d.averageResolutionHours == null ? "—" : d.averageResolutionHours.toFixed(1)}
              </p>
            </div>
          </div>
        ) : null}
      </section>

      {d ? (
        <DashboardCharts
          scope="admin"
          byStatus={d.byStatus ?? []}
          trend14={d.trend14 ?? []}
          technicianPerformance={d.technicianPerformance}
          showTechnicianBar={Boolean(d.technicianPerformance?.length)}
        />
      ) : null}

      {d && d.technicianPerformance.length > 0 ? (
        <section className="space-y-3">
          <h2 className={sectionTitle}>{t("admin.techPerf")}</h2>
          <div className={tableWrap}>
            <table className={table}>
              <thead className={tableHead}>
                <tr>
                  <th className={tableHeadCell}>{t("admin.technician")}</th>
                  <th className={`${tableHeadCell} text-end`}>{t("admin.assigned")}</th>
                  <th className={`${tableHeadCell} text-end`}>{t("admin.resolvedClosed")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {d.technicianPerformance.map((row) => (
                  <tr key={row.technicianId} className={tableRow}>
                    <td className={tableCell}>{row.fullName}</td>
                    <td className={`${tableCell} text-end`}>{row.assigned}</td>
                    <td className={`${tableCell} text-end`}>{row.resolved}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
          <Bell className={sectionIconWarning} aria-hidden />
          {t("admin.notifications")}
        </h2>
        {notes.isLoading ? <p className={mutedText}>{t("admin.loadingNotes")}</p> : null}
        {notes.isError ? (
          <p className={textError}>{t("admin.notesError", { message: formatApiError(notes.error, t) })}</p>
        ) : null}
        {!notes.isLoading && !notes.isError && notifications.length === 0 ? (
          <p className={mutedText}>{t("admin.noNotifications")}</p>
        ) : null}
        <ul className="space-y-2">
          {notifications.map((n) => (
            <li key={n.id} className={notificationItem}>
              <div>
                <p className="text-sm text-text-main">{n.message}</p>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  {new Date(n.createdAt).toLocaleString()}
                  {n.type ? ` · ${n.type}` : ""}
                  {n.incident ? (
                    <>
                      {" · "}
                      <Link className={btnLink} to={`/admin/incidents/${n.incident.id}`}>
                        {n.incident.title}
                      </Link>
                    </>
                  ) : null}
                </p>
              </div>
              <button
                type="button"
                className={`${btnSecondary} shrink-0 gap-1.5 self-start sm:self-center`}
                disabled={markRead.isPending}
                onClick={() => markRead.mutate(n.id)}
              >
                <Check className="h-4 w-4" aria-hidden />
                {t("admin.markRead")}
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
