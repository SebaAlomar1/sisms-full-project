import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "../hooks/useAppSelector";
import type { Role } from "../types/auth";
import { homePathForRole } from "../utils/authPaths";

export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const token = useAppSelector((s) => s.auth.token);
  const userRole = useAppSelector((s) => s.auth.user?.role);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (roles && userRole && !roles.includes(userRole)) {
    return <Navigate to={homePathForRole(userRole)} replace />;
  }
  if (roles && !userRole) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
