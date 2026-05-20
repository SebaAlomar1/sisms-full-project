import { useState } from "react";
import { Link } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { Search } from "lucide-react";
import axios from "axios";
import type { TFunction } from "i18next";
import { useKbSearch } from "../../api/hooks/useKnowledgeBase";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import {
  bodyText,
  btnLink,
  cardPadding,
  mutedText,
  pageLead,
  pageTitle,
  sectionTitle,
  textError,
} from "../../theme/classes";

type ArticleHit = {
  id: number;
  title: string;
  content: string;
  category?: { name: string };
  author?: { fullName: string };
};

function formatKbError(e: unknown, t: TFunction): string {
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") {
      return t("errors.networkShort");
    }
    const body = e.response?.data as { error?: { message?: string; details?: unknown } } | undefined;
    if (body?.error?.message === "Validation failed" && body.error.details) {
      return t("errors.validation", { details: JSON.stringify(body.error.details) });
    }
    return body?.error?.message ?? e.message ?? t("errors.requestFailed");
  }
  if (e instanceof Error) return e.message;
  return t("errors.requestFailed");
}

type Props = {
  showVisitorChrome?: boolean;
};

export function KnowledgeSearchPage({ showVisitorChrome }: Props) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState("");
  const [submitted, setSubmitted] = useState("");
  const { data, isLoading, isError, error } = useKbSearch(submitted);

  const hits = (data ?? []) as ArticleHit[];

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <h1 className={pageTitle}>{t("kb.title")}</h1>
        <p className={pageLead}>{t("kb.lead")}</p>
      </div>

      {showVisitorChrome ? (
        <p className={bodyText}>
          <Trans
            i18nKey="kb.visitorLine"
            components={{
              1: <Link className={btnLink} to="/login" />,
              3: <Link className={btnLink} to="/" />,
            }}
          />
        </p>
      ) : null}

      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          const q = draft.trim();
          setSubmitted(q);
        }}
      >
        <div className="min-w-0 flex-1">
          <Label htmlFor="kb-q" className="text-xs">
            {t("kb.queryLabel")}
          </Label>
          <Input id="kb-q" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={t("kb.placeholder")} />
        </div>
        <Button type="submit" disabled={draft.trim().length === 0} className="inline-flex items-center gap-2 sm:shrink-0">
          <Search className="h-4 w-4" aria-hidden />
          {t("kb.search")}
        </Button>
      </form>

      {submitted.length === 0 ? <p className={mutedText}>{t("kb.hint")}</p> : null}

      {isLoading ? <p className={mutedText}>{t("kb.searching")}</p> : null}
      {isError ? <p className={textError}>{formatKbError(error, t)}</p> : null}

      {submitted.length > 0 && !isLoading && !isError ? (
        <ul className="space-y-4">
          {hits.length === 0 ? (
            <li className={mutedText}>{t("kb.noResults")}</li>
          ) : (
            hits.map((a) => (
              <li key={a.id} className={cardPadding}>
                <h2 className={sectionTitle}>{a.title}</h2>
                <p className={`mt-1 text-xs ${mutedText}`}>
                  {a.category?.name ?? "—"}
                  {a.author?.fullName ? ` · ${a.author.fullName}` : null}
                </p>
                <p className={`mt-2 line-clamp-3 ${bodyText}`}>{a.content}</p>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
