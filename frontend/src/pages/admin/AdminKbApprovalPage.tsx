import { useState } from "react";
import { useTranslation } from "react-i18next";
import { BookMarked } from "lucide-react";
import { useAdminKbDrafts, usePublishKbArticle } from "../../api/hooks/useKnowledgeBase";
import { Button } from "../../components/ui/Button";
import { formatApiError } from "../../utils/formatApiError";
import {
  bodyText,
  cardPadding,
  mutedText,
  pageLead,
  pageTitle,
  sectionIconPrimary,
  sectionTitle,
  textError,
} from "../../theme/classes";

export function AdminKbApprovalPage() {
  const { t } = useTranslation();
  const drafts = useAdminKbDrafts();
  const publish = usePublishKbArticle();
  const [lastErrorId, setLastErrorId] = useState<number | null>(null);

  const rows = drafts.data ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className={`flex items-center gap-2 ${pageTitle}`}>
          <BookMarked className={`h-6 w-6 ${sectionIconPrimary}`} aria-hidden />
          {t("adminKb.title")}
        </h1>
        <p className={pageLead}>{t("adminKb.lead")}</p>
      </div>

      {drafts.isLoading ? <p className={mutedText}>{t("adminKb.loading")}</p> : null}
      {drafts.isError ? (
        <p className={textError}>{t("adminKb.error", { message: formatApiError(drafts.error, t) })}</p>
      ) : null}

      {!drafts.isLoading && !drafts.isError && rows.length === 0 ? <p className={mutedText}>{t("adminKb.empty")}</p> : null}

      {rows.length > 0 ? (
        <div className="space-y-6">
          {rows.map((row) => (
            <article key={row.id} className={cardPadding}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <h2 className={sectionTitle}>{row.title}</h2>
                  <p className={`text-xs ${mutedText}`}>
                    {t("adminKb.meta", {
                      category: row.category.name,
                      author: row.author.fullName,
                      date: new Date(row.createdAt).toLocaleString(),
                    })}
                  </p>
                </div>
                <Button
                  type="button"
                  disabled={publish.isPending}
                  onClick={async () => {
                    setLastErrorId(null);
                    try {
                      await publish.mutateAsync(row.id);
                      setLastErrorId(null);
                    } catch {
                      setLastErrorId(row.id);
                    }
                  }}
                >
                  {publish.isPending ? t("adminKb.publishing") : t("adminKb.publish")}
                </Button>
              </div>
              <p className={`mt-3 line-clamp-4 whitespace-pre-wrap ${bodyText}`}>{row.content}</p>
              {lastErrorId === row.id && publish.isError ? (
                <p className={`mt-2 ${textError}`}>
                  {t("adminKb.publishError", { message: formatApiError(publish.error, t) })}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
