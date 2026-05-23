import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Pencil, Plus, Trash2, Users } from "lucide-react";
import {
  useAllUsers,
  useDeleteUser,
  useUpdateUserRole,
  type SystemUserRow,
  type UserRole,
} from "../../api/hooks/useUsers";
import { formatApiError } from "../../utils/formatApiError";
import { Modal } from "../../components/ui/Modal";
import {
  alertError,
  btnDanger,
  btnGhost,
  btnPrimary,
  btnSecondary,
  label,
  mutedText,
  pageLead,
  pageTitle,
  sectionIconPrimary,
  select,
  table,
  tableCell,
  tableHead,
  tableHeadCell,
  tableRow,
  tableWrap,
  textError,
} from "../../theme/classes";

const ROLES: UserRole[] = ["EMPLOYEE", "TECHNICIAN", "ADMIN"];

function roleLabelKey(role: UserRole) {
  return `admin.usersRole_${role}` as const;
}

export function AdminUsersPage() {
  const { t } = useTranslation();
  const q = useAllUsers();
  const update = useUpdateUserRole();
  const remove = useDeleteUser();
  const [editing, setEditing] = useState<SystemUserRow | null>(null);
  const [deleting, setDeleting] = useState<SystemUserRow | null>(null);
  const [role, setRole] = useState<UserRole>("EMPLOYEE");
  const [message, setMessage] = useState<string | null>(null);

  const openEdit = (user: SystemUserRow) => {
    setMessage(null);
    setRole(user.role);
    setEditing(user);
  };

  const openDelete = (user: SystemUserRow) => {
    setMessage(null);
    setDeleting(user);
  };

  const submitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setMessage(null);
    try {
      await update.mutateAsync({ userId: editing.id, role });
      setEditing(null);
    } catch (err) {
      setMessage(formatApiError(err, t));
    }
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setMessage(null);
    try {
      await remove.mutateAsync(deleting.id);
      setDeleting(null);
    } catch (err) {
      setMessage(formatApiError(err, t));
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className={`flex items-center gap-2 ${pageTitle}`}>
            <Users className={`h-6 w-6 shrink-0 ${sectionIconPrimary}`} aria-hidden />
            {t("admin.usersTitle")}
          </h1>
          <p className={pageLead}>{t("admin.usersLead")}</p>
        </div>
        <Link to="/admin/technicians/new" className={`${btnPrimary} gap-2`}>
          <Plus className="h-4 w-4 shrink-0" aria-hidden />
          <span>{t("admin.technAdd")}</span>
        </Link>
      </div>

      {q.isLoading ? <p className={mutedText}>{t("admin.usersLoading")}</p> : null}
      {q.isError ? (
        <p className={textError}>{t("admin.usersError", { message: formatApiError(q.error, t) })}</p>
      ) : null}

      {q.data && q.data.length === 0 ? <p className={mutedText}>{t("admin.usersEmpty")}</p> : null}

      {q.data && q.data.length > 0 ? (
        <>
          <div className="space-y-3 md:hidden">
            {q.data.map((row) => (
              <article
                key={row.id}
                className="rounded-xl border border-border bg-surface p-4 shadow-card"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-text-main">{row.fullName}</p>
                    <p className="truncate text-sm text-text-secondary">{row.email}</p>
                    <p className="text-sm text-text-muted">{row.department}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary ring-1 ring-primary/25">
                    {t(roleLabelKey(row.role))}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={`${btnGhost} gap-1.5 text-primary hover:bg-primary/10`}
                    onClick={() => openEdit(row)}
                  >
                    <Pencil className="h-4 w-4" aria-hidden />
                    {t("admin.usersEditBtnShort")}
                  </button>
                  <button
                    type="button"
                    className={`${btnGhost} gap-1.5 text-error hover:bg-error/10`}
                    onClick={() => openDelete(row)}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                    {t("admin.usersDeleteBtnShort")}
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className={`${tableWrap} hidden md:block`}>
            <table className={table}>
              <thead className={tableHead}>
                <tr>
                  <th className={tableHeadCell}>{t("admin.technColName")}</th>
                  <th className={tableHeadCell}>{t("admin.technColEmail")}</th>
                  <th className={tableHeadCell}>{t("admin.technColDept")}</th>
                  <th className={tableHeadCell}>{t("admin.usersColRole")}</th>
                  <th className={`${tableHeadCell} text-end`}>{t("admin.usersColActions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {q.data.map((row) => (
                  <tr key={row.id} className={tableRow}>
                    <td className={tableCell}>{row.fullName}</td>
                    <td className={tableCell}>{row.email}</td>
                    <td className={tableCell}>{row.department}</td>
                    <td className={tableCell}>
                      <span className="inline-flex rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary ring-1 ring-primary/25">
                        {t(roleLabelKey(row.role))}
                      </span>
                    </td>
                    <td className={`${tableCell} text-end`}>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          className={`${btnGhost} gap-1.5 px-3 py-1.5 text-primary hover:bg-primary/10`}
                          onClick={() => openEdit(row)}
                          aria-label={t("admin.usersEditBtn", { name: row.fullName })}
                        >
                          <Pencil className="h-4 w-4 shrink-0" aria-hidden />
                          {t("admin.usersEditBtnShort")}
                        </button>
                        <button
                          type="button"
                          className={`${btnGhost} gap-1.5 px-3 py-1.5 text-error hover:bg-error/10`}
                          onClick={() => openDelete(row)}
                          aria-label={t("admin.usersDeleteBtn", { name: row.fullName })}
                        >
                          <Trash2 className="h-4 w-4 shrink-0" aria-hidden />
                          {t("admin.usersDeleteBtnShort")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}

      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        title={t("admin.usersEditTitle")}
        description={editing?.fullName}
        footer={
          <>
            <button type="button" className={btnSecondary} onClick={() => setEditing(null)}>
              {t("common.cancel")}
            </button>
            <button
              type="submit"
              form="edit-user-role-form"
              className={btnPrimary}
              disabled={update.isPending}
            >
              {update.isPending ? t("admin.usersEditSaving") : t("admin.usersEditSave")}
            </button>
          </>
        }
      >
        <form id="edit-user-role-form" onSubmit={submitEdit} className="space-y-4">
          <div>
            <label htmlFor="user-role" className={label}>
              {t("admin.usersColRole")}
            </label>
            <select
              id="user-role"
              className={select}
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {t(roleLabelKey(r))}
                </option>
              ))}
            </select>
          </div>
          {message && editing ? <p className={alertError}>{message}</p> : null}
        </form>
      </Modal>

      <Modal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={t("admin.usersDeleteTitle")}
        description={t("admin.usersDeleteLead", { name: deleting?.fullName ?? "" })}
        footer={
          <>
            <button type="button" className={btnSecondary} onClick={() => setDeleting(null)}>
              {t("common.cancel")}
            </button>
            <button
              type="button"
              className={btnDanger}
              disabled={remove.isPending}
              onClick={() => void confirmDelete()}
            >
              {remove.isPending ? t("admin.usersDeleteSaving") : t("admin.usersDeleteConfirm")}
            </button>
          </>
        }
      >
        <p className="text-sm text-text-secondary">{t("admin.usersDeleteWarning")}</p>
        {message && deleting ? <p className={`mt-3 ${alertError}`}>{message}</p> : null}
      </Modal>
    </div>
  );
}
