import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, ListChecks, MessageSquare, UserCog } from "lucide-react";
import { IncidentAttachments, IncidentSlaPanel, type IncidentSla } from "../../components/incidents";
import { canUploadIncidentAttachments } from "../../utils/incidentAccess";
import { useAppSelector } from "../../hooks/useAppSelector";
import {
  useIncidentDetail,
  usePostComment,
  useUpdateIncidentStatus,
  useAssignIncident,
  type IncidentDetailResponse,
} from "../../api/hooks/useIncidents";
import { useIncidentRealtime } from "../../hooks/useIncidentRealtime";
import { useTechnicians } from "../../api/hooks/useUsers";
import { TimelineView, type TimelineItem } from "../../components/common/TimelineView";
import { StatusBadge } from "../../components/common/StatusBadge";
import { PriorityIcon } from "../../components/common/PriorityIcon";
import { Button } from "../../components/ui/Button";
import { formatApiError } from "../../utils/formatApiError";
import {
  bodyText,
  cardPadding,
  linkBack,
  mutedText,
  pageTitleLg,
  sectionIconPrimary,
  sectionTitle,
  select,
  textError,
  textarea,
  alertWarning,
} from "../../theme/classes";

const STATUSES = ["NEW", "IN_PROGRESS", "NEEDS_INFO", "RESOLVED", "CLOSED"] as const;

type AiAnalysisShape = {
  confidenceScore: number | null;
  predictedCategory?: { name: string } | null;
};

function normalizeTimeline(detail: IncidentDetailResponse): TimelineItem[] {
  const base = detail.timeline.map((item) => ({
    ...item,
    at: typeof item.at === "string" ? item.at : new Date(item.at as unknown as Date).toISOString(),
  })) as TimelineItem[];

  const inc = detail.incident as Record<string, unknown> & {
    createdAt?: string;
    priority?: string;
    aiAnalysis?: AiAnalysisShape | null;
  };
  const ai = inc.aiAnalysis;
  if (ai?.predictedCategory?.name) {
    const at =
      typeof inc.createdAt === "string"
        ? inc.createdAt
        : new Date(inc.createdAt as unknown as Date).toISOString();
    base.unshift({
      type: "AI",
      at,
      payload: {
        categoryName: ai.predictedCategory.name,
        confidenceScore: ai.confidenceScore,
        suggestedPriority: String(inc.priority ?? ""),
      },
    });
  }

  return base.sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
}

type CommentForm = { text: string };

function IncidentDetailInner({
  incidentId,
  listPath,
  adminIncidentTools,
}: {
  incidentId: number;
  listPath: string;
  adminIncidentTools?: boolean;
}) {
  const { t } = useTranslation();
  const role = useAppSelector((s) => s.auth.user?.role);
  const userId = useAppSelector((s) => s.auth.user?.id);
  const { data, isLoading, isError } = useIncidentDetail(incidentId);
  useIncidentRealtime(incidentId);
  const postComment = usePostComment(incidentId);
  const updateStatus = useUpdateIncidentStatus(incidentId);
  const assignIncident = useAssignIncident(incidentId);
  const technicians = useTechnicians({
    enabled: Boolean(adminIncidentTools && role === "ADMIN"),
  });
  const { register, handleSubmit, reset, formState } = useForm<CommentForm>({ defaultValues: { text: "" } });
  const [status, setStatus] = useState<string>("");
  const [chosenTechId, setChosenTechId] = useState("");

  const timelineItems = useMemo(() => (data ? normalizeTimeline(data) : []), [data]);

  const onComment = handleSubmit(async (values) => {
    await postComment.mutateAsync(values.text);
    reset();
  });

  if (isLoading) return <p className={mutedText}>{t("incidentDetail.loading")}</p>;
  if (isError || !data) {
    return <p className={textError}>{t("incidentDetail.notFound")}</p>;
  }

  const inc = data.incident;
  const tech = inc.technician;
  const currentTechId = tech?.id ?? "";
  const canUploadAttachments =
    Boolean(userId && role) &&
    canUploadIncidentAttachments(role!, userId!, {
      creatorId: inc.creator.id,
      technicianId: tech?.id ?? null,
    });

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <Link to={listPath} className={`${linkBack} gap-1.5`}>
          <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden />
          {t("incidentDetail.back")}
        </Link>
        <h1 className={`mt-2 ${pageTitleLg}`}>{inc.title}</h1>
        <div className={`mt-2 flex flex-wrap items-center gap-3 ${bodyText}`}>
          <StatusBadge status={String(inc.status)} />
          <PriorityIcon priority={String(inc.priority)} />
          <span>#{inc.id}</span>
          <span>{String((inc as { location?: string }).location ?? "")}</span>
        </div>
      </div>

      {adminIncidentTools && role === "ADMIN" ? (
        <section className={cardPadding}>
          <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
            <UserCog className={sectionIconPrimary} aria-hidden />
            {t("incidentDetail.assignSection")}
          </h2>
          <p className={`mt-2 ${bodyText}`}>
            <span className="font-medium text-text-main">{t("incidentDetail.currentAssign")}: </span>
            {tech ? `${tech.fullName} (${tech.email})` : t("incidentDetail.unassigned")}
          </p>
          {technicians.isLoading ? <p className={`mt-3 ${mutedText}`}>{t("admin.technLoading")}</p> : null}
          {technicians.isError ? (
            <p className={`mt-3 ${textError}`}>
              {t("admin.technError", { message: formatApiError(technicians.error, t) })}
            </p>
          ) : null}
          {technicians.data && technicians.data.length === 0 ? (
            <p className={`mt-3 ${alertWarning}`}>{t("incidentDetail.noTechs")}</p>
          ) : null}
          {technicians.data && technicians.data.length > 0 ? (
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <select
                className={`${select} max-w-md`}
                aria-label={t("incidentDetail.selectTech")}
                value={chosenTechId}
                onChange={(e) => setChosenTechId(e.target.value)}
              >
                <option value="">{t("incidentDetail.selectTech")}</option>
                {technicians.data.map((row) => (
                  <option key={row.id} value={row.id}>
                    {row.fullName} — {row.email}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                disabled={
                  assignIncident.isPending ||
                  !chosenTechId ||
                  chosenTechId === currentTechId
                }
                onClick={async () => {
                  await assignIncident.mutateAsync(chosenTechId);
                  setChosenTechId("");
                }}
              >
                {assignIncident.isPending ? t("incidentDetail.assigning") : t("incidentDetail.assignBtn")}
              </Button>
            </div>
          ) : null}
          {assignIncident.isError ? (
            <p className={`mt-2 ${textError}`}>
              {t("incidentDetail.assignError")} {formatApiError(assignIncident.error, t)}
            </p>
          ) : null}
        </section>
      ) : null}

      <section>
        <h2 className={sectionTitle}>{t("incidentDetail.description")}</h2>
        <p className={`mt-2 whitespace-pre-wrap ${bodyText}`}>{String(inc.description)}</p>
      </section>

      <IncidentSlaPanel sla={(inc as { sla?: IncidentSla | null }).sla} />

      <IncidentAttachments incidentId={incidentId} canUpload={canUploadAttachments} />

      {(role === "TECHNICIAN" || role === "ADMIN") && (
        <section className={cardPadding}>
          <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
            <ListChecks className={sectionIconPrimary} aria-hidden />
            {t("incidentDetail.updateStatus")}
          </h2>
          <div className="mt-3 flex flex-wrap items-end gap-3">
            <select
              className={select}
              value={status || String(inc.status)}
              onChange={(e) => setStatus(e.target.value)}
              aria-label={t("incidentDetail.newStatus")}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <Button
              type="button"
              disabled={updateStatus.isPending || (status || String(inc.status)) === String(inc.status)}
              onClick={async () => {
                await updateStatus.mutateAsync(status || String(inc.status));
                setStatus("");
              }}
            >
              {updateStatus.isPending ? t("incidentDetail.saving") : t("incidentDetail.saveStatus")}
            </Button>
          </div>
          {updateStatus.isError ? <p className={`mt-2 ${textError}`}>{t("incidentDetail.statusError")}</p> : null}
        </section>
      )}

      <section>
        <h2 className={sectionTitle}>{t("incidentDetail.activity")}</h2>
        <div className="mt-4">
          <TimelineView items={timelineItems} />
        </div>
      </section>

      <section className={cardPadding}>
        <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
          <MessageSquare className={sectionIconPrimary} aria-hidden />
          {t("incidentDetail.addComment")}
        </h2>
        <form className="mt-3 space-y-3" onSubmit={onComment}>
          <textarea
            rows={3}
            className={textarea}
            placeholder={t("incidentDetail.commentPlaceholder")}
            aria-label={t("incidentDetail.commentLabel")}
            {...register("text", { required: true })}
          />
          <Button type="submit" disabled={formState.isSubmitting || postComment.isPending}>
            {postComment.isPending ? t("incidentDetail.posting") : t("incidentDetail.post")}
          </Button>
        </form>
      </section>
    </div>
  );
}

export function IncidentDetailPage({
  listPath,
  adminIncidentTools,
}: {
  listPath: string;
  adminIncidentTools?: boolean;
}) {
  const { t } = useTranslation();
  const { id } = useParams();
  const incidentId = id ? Number.parseInt(id, 10) : NaN;

  if (!Number.isFinite(incidentId)) {
    return <p className={textError}>{t("incidentDetail.invalidId")}</p>;
  }

  return <IncidentDetailInner incidentId={incidentId} listPath={listPath} adminIncidentTools={adminIncidentTools} />;
}
