import { useTranslation } from "react-i18next";
import { signOut } from "../../api/authSession";
import { useAppDispatch, useAppSelector } from "../../hooks/useAppSelector";
import { HeaderToolbar } from "../layout/HeaderToolbar";

export function DashboardTopBar() {
  const { t, i18n } = useTranslation();
  const headerDir = i18n.language.startsWith("ar") ? "rtl" : "ltr";
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const displayName = user?.email?.split("@")[0] ?? t("dashboard.user");

  return (
    <header className="dashboard-top-header" dir={headerDir}>
      <HeaderToolbar
        variant="dashboard"
        showNotifications
        userDisplayName={displayName}
        onLogout={() => void signOut(dispatch)}
      />
    </header>
  );
}
