import { useState } from "react";
import { Link } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { FadeIn } from "../../components/motion/FadeIn";
import axios from "axios";
import type { TFunction } from "i18next";
import { useKbSearch } from "../../api/hooks/useKnowledgeBase";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import {
  bodyText,
  btnLink,
  cardInteractive,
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
  const [openArticleId, setOpenArticleId] = useState<number | null>(null);
  const { data, isLoading, isError, error } = useKbSearch(submitted);

  const hasActiveSearch = submitted.trim().length > 0;
  const hits = (data ?? []) as ArticleHit[];
  const openArticle =
    hasActiveSearch && openArticleId !== null ? hits.find((a) => a.id === openArticleId) : undefined;

  const clearSearchResults = () => {
    setSubmitted("");
    setOpenArticleId(null);
  };

  const handleQueryChange = (value: string) => {
    setDraft(value);
    if (value.trim().length === 0) {
      clearSearchResults();
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <FadeIn className="space-y-2">
        <h1 className={pageTitle}>{t("kb.title")}</h1>
        <p className={pageLead}>{t("kb.lead")}</p>
      </FadeIn>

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
          if (q.length === 0) {
            clearSearchResults();
            return;
          }
          setSubmitted(q);
          setOpenArticleId(null);
        }}
      >
        <div className="min-w-0 flex-1">
          <Label htmlFor="kb-q" className="text-xs">
            {t("kb.queryLabel")}
          </Label>
          <Input
            id="kb-q"
            value={draft}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder={t("kb.placeholder")}
          />
        </div>
        <Button type="submit" disabled={draft.trim().length === 0} className="inline-flex items-center gap-2 sm:shrink-0">
          <Search className="h-4 w-4" aria-hidden />
          {t("kb.search")}
        </Button>
      </form>

      {!hasActiveSearch ? <p className={mutedText}>{t("kb.hint")}</p> : null}

      {hasActiveSearch && isLoading ? <p className={mutedText}>{t("kb.searching")}</p> : null}
      {hasActiveSearch && isError ? <p className={textError}>{formatKbError(error, t)}</p> : null}

      {hasActiveSearch && !isLoading && !isError ? (
        <>
          {openArticleId !== null && openArticle ? (
            <article key={`kb-article-${openArticle.id}`} className={cardPadding}>
              <h2 className={sectionTitle}>{openArticle.title}</h2>
              <p className={`mt-1 text-xs ${mutedText}`}>
                {openArticle.category?.name ?? "—"}
                {openArticle.author?.fullName ? ` · ${openArticle.author.fullName}` : null}
              </p>
              <div className="mt-3">
                <p className={`text-xs font-medium ${mutedText}`}>{t("kb.contentLabel")}</p>
                <p className={`mt-1 whitespace-pre-wrap ${bodyText}`}>{openArticle.content}</p>
              </div>
              <div className="mt-6 flex justify-end border-t border-border pt-4">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={clearSearchResults}
                  aria-label={t("kb.closeArticle")}
                >
                  {t("common.close")}
                </Button>
              </div>
            </article>
          ) : (
            <ul className="space-y-4" role="list">
              {hits.length === 0 ? (
                <li className={mutedText}>{t("kb.noResults")}</li>
              ) : (
                hits.map((a, i) => (
                  <motion.li
                    key={a.id}
                    role="listitem"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <button
                      type="button"
                      className={`${cardInteractive} w-full p-5 text-start sm:p-6`}
                      onClick={() => setOpenArticleId(a.id)}
                    >
                      <h2 className={sectionTitle}>{a.title}</h2>
                      <p className={`mt-1 text-xs ${mutedText}`}>
                        {a.category?.name ?? "—"}
                        {a.author?.fullName ? ` · ${a.author.fullName}` : null}
                      </p>
                    </button>
                  </motion.li>
                ))
              )}
            </ul>
          )}
        </>
      ) : null}
    </div>
  );
}
