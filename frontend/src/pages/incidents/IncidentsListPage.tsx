import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { departmentLabel } from "../../api/hooks/useDepartments";
import axios from "axios";
import type { TFunction } from "i18next";
import { useIncidents } from "../../api/hooks/useIncidents";
import { DataTable, type Column } from "../../components/common/DataTable";
import { PriorityIcon } from "../../components/common/PriorityIcon";
import { StatusBadge } from "../../components/common/StatusBadge";
import { btnLink, mutedText, pageTitle, textError } from "../../theme/classes";

type Row = Record<string, unknown> & {
  id: number;
  title: string;
  status: string;
  priority: string;
  category?: { name: string };
  serviceDepartment?: { nameAr: string; nameEn: string } | null;
  technician?: { fullName: string } | null;
  createdAt: string;
};

function formatIncidentsError(e: unknown, t: TFunction): string {
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") {
      return t("errors.network");
    }
    const body = e.response?.data as { error?: { message?: string; details?: unknown } } | undefined;
    if (body?.error?.message === "Validation failed" && body.error.details) {
      return t("errors.validation", { details: JSON.stringify(body.error.details) });
    }
    return body?.error?.message ?? e.message ?? t("errors.requestFailed");
  }
  if (e instanceof Error) return e.message;
  return t("errors.requestFailed");
}

export function IncidentsListPage({ basePath, titleKey }: { basePath: string; titleKey: string }) {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError, error } = useIncidents();

  const rows = (data ?? []) as Row[];

  const showAssignment = basePath === "/tech" || basePath === "/admin";

  const columns: Column<Row>[] = [
    {
      key: "department",
      header: t("incidents.colDepartment"),
      render: (row) =>
        row.serviceDepartment ? departmentLabel(row.serviceDepartment, i18n.language) : "—",
    },
    { key: "id", header: t("incidents.colId") },
    {
      key: "title",
      header: t("incidents.colTitle"),
      render: (row) => (
        <Link className={btnLink} to={`${basePath}/incidents/${row.id}`}>
          {row.title}
        </Link>
      ),
    },
    ...(showAssignment
      ? [
          {
            key: "assignment",
            header: t("incidents.colAssignment"),
            render: (row: Row) =>
              row.technician?.fullName ?? "—",
          } as Column<Row>,
        ]
      : []),
    {
      key: "status",
      header: t("incidents.colStatus"),
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "priority",
      header: t("incidents.colPriority"),
      render: (row) => <PriorityIcon priority={row.priority} />,
    },
    { key: "category", header: t("incidents.colCategory"), render: (row) => row.category?.name ?? "—" },
    {
      key: "createdAt",
      header: t("incidents.colCreated"),
      render: (row) => new Date(row.createdAt).toLocaleString(),
    },
  ];

  if (isLoading) return <p className={mutedText}>{t("incidents.loading")}</p>;
  if (isError) {
    return <p className={textError}>{t("incidents.failed", { message: formatIncidentsError(error, t) })}</p>;
  }

  return (
    <div className="space-y-4">
      <h1 className={pageTitle}>{t(titleKey)}</h1>
      <DataTable columns={columns} rows={rows} emptyMessage={t("incidents.empty")} />
    </div>
  );
}
