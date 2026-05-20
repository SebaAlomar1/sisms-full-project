import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../hooks/useAppSelector";
import { homePathForRole } from "../utils/authPaths";

/** Redirects authenticated users away from login/register to their role home. */
export function GuestRoute() {
  const token = useAppSelector((s) => s.auth.token);
  const user = useAppSelector((s) => s.auth.user);

  if (token && user?.role) {
    return <Navigate to={homePathForRole(user.role)} replace />;
  }
  if (token && !user?.role) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
