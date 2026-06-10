import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAppSelector } from "../hooks/useAppSelector";
import type { Role } from "../types/auth";
import { homePathForRole, isKnownRole } from "../utils/authPaths";
import { mutedText } from "../theme/classes";

function SessionLoading() {
  const { t } = useTranslation();
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
      <p className={mutedText}>{t("auth.sessionLoading")}</p>
    </div>
  );
}

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const status = useAppSelector((s) => s.auth.status);
  const user = useAppSelector((s) => s.auth.user);
  const userRole = user?.role;
  const location = useLocation();

  if (status === "unknown") {
    return <SessionLoading />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (roles && !userRole) {
    return <SessionLoading />;
  }

  if (roles && userRole && !roles.includes(userRole)) {
    return <Navigate to={homePathForRole(userRole)} replace />;
  }

  if (userRole && !isKnownRole(userRole)) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
