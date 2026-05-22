import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { MainNav } from "./MainNav";
import { publicFooter, shell, skipLink } from "../../theme/classes";

export function PublicLayout() {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <div className={`app-mesh flex min-h-screen flex-col ${shell}`}>
      <a href="#main-content" className={skipLink}>
        {t("common.skipToMain")}
      </a>
      <MainNav />
      <main id="main-content" className="flex-1 pt-14 sm:pt-16" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className={publicFooter} role="contentinfo">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <p>{t("public.footerCopy", { year })}</p>
          <p className="text-center sm:text-right">{t("public.footerTagline")}</p>
        </div>
      </footer>
    </div>
  );
}
