import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuditLogs } from "../../api/hooks/useAuditLogs";
import { departmentLabel } from "../../api/hooks/useDepartments";
import { DataTable, type Column } from "../../components/common/DataTable";
import { btnLink, mutedText, pageLead, pageTitle, textError } from "../../theme/classes";

type Row = {
  id: number;
  createdAt: string;
  action: string;
  oldValue: string | null;
  newValue: string | null;
  actor: { fullName: string; role: string };
  incident: {
    id: number;
    title: string;
    serviceDepartment: { nameAr: string; nameEn: string } | null;
  };
};

export function AdminAuditLogsPage() {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError } = useAuditLogs({ limit: 100 });

  const columns: Column<Row>[] = [
    {
      key: "at",
      header: t("audit.colWhen"),
      render: (row) => new Date(row.createdAt).toLocaleString(),
    },
    {
      key: "incident",
      header: t("audit.colIncident"),
      render: (row) => (
        <Link className={btnLink} to={`/admin/incidents/${row.incident.id}`}>
          #{row.incident.id} — {row.incident.title}
        </Link>
      ),
    },
    {
      key: "department",
      header: t("audit.colDepartment"),
      render: (row) =>
        row.incident.serviceDepartment
          ? departmentLabel(row.incident.serviceDepartment, i18n.language)
          : "—",
    },
    { key: "action", header: t("audit.colAction"), render: (row) => row.action },
    {
      key: "actor",
      header: t("audit.colActor"),
      render: (row) => `${row.actor.fullName} (${row.actor.role})`,
    },
    {
      key: "change",
      header: t("audit.colChange"),
      render: (row) => (
        <span className="text-sm">
          {row.oldValue ?? "—"} → {row.newValue ?? "—"}
        </span>
      ),
    },
  ];

  if (isLoading) return <p className={mutedText}>{t("audit.loading")}</p>;
  if (isError) return <p className={textError}>{t("audit.failed")}</p>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className={pageTitle}>{t("audit.title")}</h1>
        <p className={pageLead}>{t("audit.lead")}</p>
      </div>
      <DataTable columns={columns} rows={(data ?? []) as Row[]} emptyMessage={t("audit.empty")} />
    </div>
  );
}
