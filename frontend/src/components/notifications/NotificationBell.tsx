import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Check } from "lucide-react";
import { useNotifications, useMarkNotificationRead } from "../../api/hooks/useSystem";
import { useAppSelector } from "../../hooks/useAppSelector";
import { homePathForRole } from "../../utils/authPaths";
import { formatApiError } from "../../utils/formatApiError";
import { iconBtn, mutedText, textError } from "../../theme/classes";

type NotificationRow = {
  id: number;
  message: string;
  type: string;
  createdAt: string;
  incident?: { id: number; title: string } | null;
};

function incidentPath(role: string | undefined, incidentId: number): string {
  if (role === "ADMIN") return `/admin/incidents/${incidentId}`;
  if (role === "TECHNICIAN") return `/tech/incidents/${incidentId}`;
  return `/employee/incidents/${incidentId}`;
}

function formatBadgeCount(count: number): string {
  if (count > 99) return "99+";
  if (count > 9) return "9+";
  return String(count);
}

export function NotificationBell({ buttonClassName }: { buttonClassName?: string }) {
  const { t } = useTranslation();
  const user = useAppSelector((s) => s.auth.user);
  const role = user?.role;
  const [open, setOpen] = useState(false);
  const notes = useNotifications({ enabled: Boolean(user) });
  const markRead = useMarkNotificationRead();
  const rows = (notes.data ?? []) as NotificationRow[];
  const count = rows.length;
  const btnClass = buttonClassName ?? iconBtn;

  return (
    <div className="notification-bell">
      <button
        type="button"
        className={btnClass}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t("notifications.bell", { count })}
        onClick={() => setOpen((o) => !o)}
      >
        <Bell aria-hidden />
      </button>
      {count > 0 ? (
        <span
          className={`notification-bell__badge${count > 9 ? " notification-bell__badge--wide" : ""}`}
          aria-hidden
        >
          {formatBadgeCount(count)}
        </span>
      ) : null}

      <AnimatePresence>
        {open ? (
          <>
            <button
              type="button"
              className="fixed inset-0 z-[85] cursor-default bg-transparent"
              aria-label={t("common.close")}
              onClick={() => setOpen(false)}
            />
            <motion.div
              role="dialog"
              aria-label={t("notifications.title")}
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              className="notification-bell__panel"
            >
              <p className="mb-2 text-sm font-semibold text-text-main">{t("notifications.title")}</p>
              {notes.isLoading ? <p className={mutedText}>{t("notifications.loading")}</p> : null}
              {notes.isError ? (
                <p className={textError}>{formatApiError(notes.error, t)}</p>
              ) : null}
              {!notes.isLoading && !notes.isError && rows.length === 0 ? (
                <p className={mutedText}>{t("notifications.empty")}</p>
              ) : null}
              <ul className="max-h-64 space-y-2 overflow-y-auto">
                {rows.map((n) => (
                  <li
                    key={n.id}
                    className="rounded-lg border border-border-subtle bg-bg-secondary/60 p-2 text-sm"
                  >
                    <p className="text-text-main">{n.message}</p>
                    <p className={`mt-1 text-xs ${mutedText}`}>
                      {new Date(n.createdAt).toLocaleString()}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {n.incident ? (
                        <Link
                          to={incidentPath(role, n.incident.id)}
                          className="text-xs font-semibold text-primary hover:underline"
                          onClick={() => setOpen(false)}
                        >
                          {n.incident.title}
                        </Link>
                      ) : null}
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 text-xs font-medium text-text-secondary hover:text-text-main"
                        disabled={markRead.isPending}
                        onClick={() => markRead.mutate(n.id)}
                      >
                        <Check className="h-3 w-3" aria-hidden />
                        {t("notifications.markRead")}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <Link
                to={homePathForRole(role ?? "EMPLOYEE")}
                className="mt-3 block text-center text-xs font-medium text-primary hover:underline"
                onClick={() => setOpen(false)}
              >
                {t("notifications.viewDashboard")}
              </Link>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
