import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { ArrowLeft, Building2, ListChecks, MessageSquare } from "lucide-react";
import { IncidentAttachments, IncidentSlaPanel, type IncidentSla } from "../../components/incidents";
import { canUploadIncidentAttachments } from "../../utils/incidentAccess";
import { useAppSelector } from "../../hooks/useAppSelector";
import {
  useIncidentDetail,
  usePostComment,
  useUpdateIncidentStatus,
  type IncidentDetailResponse,
} from "../../api/hooks/useIncidents";
import { departmentLabel } from "../../api/hooks/useDepartments";
import { useIncidentRealtime } from "../../hooks/useIncidentRealtime";
import { TimelineView, type TimelineItem } from "../../components/common/TimelineView";
import { StatusBadge } from "../../components/common/StatusBadge";
import { PriorityIcon } from "../../components/common/PriorityIcon";
import { Button } from "../../components/ui/Button";
import { Label } from "../../components/ui/Label";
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
} from "../../theme/classes";
import { statusOptionsForTechnician } from "../../utils/incidentStatus";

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
  const { t, i18n } = useTranslation();
  const role = useAppSelector((s) => s.auth.user?.role);
  const userId = useAppSelector((s) => s.auth.user?.id);
  const { data, isLoading, isError } = useIncidentDetail(incidentId);
  useIncidentRealtime(incidentId);
  const postComment = usePostComment(incidentId);
  const updateStatus = useUpdateIncidentStatus(incidentId);
  const { register, handleSubmit, reset, formState } = useForm<CommentForm>({ defaultValues: { text: "" } });
  const [status, setStatus] = useState<string>("");
  const [resolutionSummary, setResolutionSummary] = useState("");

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
  const serviceDept = (inc as { serviceDepartment?: { nameAr: string; nameEn: string } | null })
    .serviceDepartment;
  const resolutionText = String((inc as { resolutionSummary?: string | null }).resolutionSummary ?? "");
  const statusChoices =
    role === "TECHNICIAN" ? statusOptionsForTechnician(String(inc.status)) : [];
  const canChangeStatus = role === "TECHNICIAN" && statusChoices.length > 0;
  const showStatusReadOnly = role === "ADMIN" && Boolean(adminIncidentTools);
  const needsResolutionNote = status === "CLOSED" || status === "RESOLVED";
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

      <section className={cardPadding}>
        <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
          <Building2 className={sectionIconPrimary} aria-hidden />
          {t("incidentDetail.routingSection")}
        </h2>
        <p className={`mt-2 ${bodyText}`}>
          <span className="font-medium text-text-main">{t("incidentDetail.serviceDepartment")}: </span>
          {serviceDept ? departmentLabel(serviceDept, i18n.language) : "—"}
        </p>
        <p className={`mt-2 ${bodyText}`}>
          <span className="font-medium text-text-main">{t("incidentDetail.assignedTechnician")}: </span>
          {tech ? `${tech.fullName} (${tech.email})` : t("incidentDetail.unassigned")}
        </p>
        {resolutionText ? (
          <div className="mt-3">
            <p className="font-medium text-text-main">{t("incidentDetail.resolutionSummary")}</p>
            <p className={`mt-1 whitespace-pre-wrap ${bodyText}`}>{resolutionText}</p>
          </div>
        ) : null}
      </section>

      <section>
        <h2 className={sectionTitle}>{t("incidentDetail.description")}</h2>
        <p className={`mt-2 whitespace-pre-wrap ${bodyText}`}>{String(inc.description)}</p>
      </section>

      <IncidentSlaPanel sla={(inc as { sla?: IncidentSla | null }).sla} />

      <IncidentAttachments incidentId={incidentId} canUpload={canUploadAttachments} />

      {showStatusReadOnly ? (
        <section className={cardPadding}>
          <h2 className={sectionTitle}>{t("incidentDetail.incidentStatus")}</h2>
          <div className="mt-2">
            <StatusBadge status={String(inc.status)} />
          </div>
          <p className={`mt-2 ${mutedText}`}>{t("incidentDetail.statusViewOnly")}</p>
        </section>
      ) : null}

      {canChangeStatus ? (
        <section className={cardPadding}>
          <h2 className={`flex items-center gap-2 ${sectionTitle}`}>
            <ListChecks className={sectionIconPrimary} aria-hidden />
            {t("incidentDetail.updateStatus")}
          </h2>
          <p className={`mt-1 ${mutedText}`}>
            {t("incidentDetail.currentStatus")}: {String(inc.status)}
          </p>
          <div className="mt-3 space-y-3">
            <div className="flex flex-wrap items-end gap-3">
              <select
                className={select}
                value={status || ""}
                onChange={(e) => setStatus(e.target.value)}
                aria-label={t("incidentDetail.newStatus")}
              >
                <option value="">{t("incidentDetail.selectNewStatus")}</option>
                {statusChoices.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            {needsResolutionNote ? (
              <div>
                <Label htmlFor="resolution-summary">{t("incidentDetail.resolutionSummaryLabel")}</Label>
                <textarea
                  id="resolution-summary"
                  rows={4}
                  className={textarea}
                  value={resolutionSummary}
                  onChange={(e) => setResolutionSummary(e.target.value)}
                  placeholder={t("incidentDetail.resolutionSummaryPlaceholder")}
                />
              </div>
            ) : null}
            <Button
              type="button"
              disabled={
                updateStatus.isPending ||
                !status ||
                status === String(inc.status) ||
                (needsResolutionNote && resolutionSummary.trim().length < 10)
              }
              onClick={async () => {
                await updateStatus.mutateAsync({
                  status,
                  resolutionSummary: needsResolutionNote ? resolutionSummary.trim() : undefined,
                });
                setStatus("");
                setResolutionSummary("");
              }}
            >
              {updateStatus.isPending ? t("incidentDetail.saving") : t("incidentDetail.saveStatus")}
            </Button>
          </div>
          {updateStatus.isError ? <p className={`mt-2 ${textError}`}>{t("incidentDetail.statusError")}</p> : null}
        </section>
      ) : null}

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
