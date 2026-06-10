import { useTranslation } from "react-i18next";
import { Clock } from "lucide-react";
import { alertWarning, bodyText, cardPadding, sectionIconWarning, sectionTitle } from "../../theme/classes";

export type IncidentSla = {
  dueDate: string;
  escalationLevel: number;
  isEscalated: boolean;
  lastEscalatedAt?: string | null;
};

export function IncidentSlaPanel({ sla }: { sla: IncidentSla | null | undefined }) {
  const { t } = useTranslation();

  if (!sla) {
    return (
      <section className={cardPadding}>
        <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
          <Clock className={sectionIconWarning} aria-hidden />
          {t("incidentDetail.slaTitle")}
        </h2>
        <p className={`mt-2 ${bodyText}`}>{t("incidentDetail.slaNone")}</p>
      </section>
    );
  }

  const due = new Date(sla.dueDate);
  const now = Date.now();
  const remainingMs = due.getTime() - now;
  const overdue = due.getTime() < now;
  const breached = sla.isEscalated || sla.escalationLevel > 0;
  const approaching = !overdue && due.getTime() - now < 2 * 60 * 60 * 1000;

  const absHours = Math.round(Math.abs(remainingMs) / (1000 * 60 * 60));

  return (
    <section className={cardPadding}>
      <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
        <Clock className={sectionIconWarning} aria-hidden />
        {t("incidentDetail.slaTitle")}
      </h2>
      <dl className={`mt-3 grid gap-2 text-sm sm:grid-cols-2 ${bodyText}`}>
        <div>
          <dt className="font-medium text-text-muted">{t("incidentDetail.slaDue")}</dt>
          <dd className={overdue || breached ? "text-warning" : "text-text-main"}>
            {due.toLocaleString()}
            {overdue ? ` · ${t("incidentDetail.slaOverdue")}` : null}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-text-muted">{t("incidentDetail.slaRemaining")}</dt>
          <dd className={overdue ? "text-error" : "text-text-main"}>
            {overdue
              ? t("incidentDetail.slaOverdueBy", { hours: absHours })
              : t("incidentDetail.slaDueIn", { hours: absHours })}
          </dd>
        </div>
        <div>
          <dt className="font-medium text-text-muted">{t("incidentDetail.slaEscalationLevel")}</dt>
          <dd className="text-text-main">{sla.escalationLevel}</dd>
        </div>
        <div>
          <dt className="font-medium text-text-muted">{t("incidentDetail.slaEscalated")}</dt>
          <dd className="text-text-main">{sla.isEscalated ? t("common.yes") : t("common.no")}</dd>
        </div>
        {sla.lastEscalatedAt ? (
          <div>
            <dt className="font-medium text-text-muted">{t("incidentDetail.slaLastEscalation")}</dt>
            <dd className="text-text-main">{new Date(sla.lastEscalatedAt).toLocaleString()}</dd>
          </div>
        ) : null}
      </dl>
      {approaching && !breached ? (
        <p className={`mt-3 ${alertWarning}`}>{t("incidentDetail.slaApproachingHint")}</p>
      ) : null}
      {breached || overdue ? (
        <p className={`mt-3 ${alertWarning}`}>{t("incidentDetail.slaBreachedHint")}</p>
      ) : null}
    </section>
  );
}
