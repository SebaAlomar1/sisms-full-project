import { lazy, Suspense, type ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { mutedText } from "../../theme/classes";

const LazyDashboardCharts = lazy(() =>
  import("./DashboardCharts").then((m) => ({ default: m.DashboardCharts }))
);

export type { DashboardChartsProps } from "./DashboardCharts";
export { INCIDENT_STATUS_COLORS, colorForStatus } from "./statusColors";

export function DashboardCharts(props: ComponentProps<typeof LazyDashboardCharts>) {
  const { t } = useTranslation();
  return (
    <Suspense
      fallback={<p className={mutedText}>{t("analytics.loading")}</p>}
    >
      <LazyDashboardCharts {...props} />
    </Suspense>
  );
}
