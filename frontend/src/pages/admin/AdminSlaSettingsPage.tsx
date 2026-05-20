import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Settings } from "lucide-react";
import { useSlaPolicy, useUpdateSlaPolicy, type SlaPolicy } from "../../api/hooks/useSlaPolicy";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { formatApiError } from "../../utils/formatApiError";
import {
  alertSuccess,
  cardPadding,
  mutedText,
  pageLead,
  pageTitle,
  sectionIconPrimary,
  sectionTitle,
  textError,
} from "../../theme/classes";

type Form = Omit<SlaPolicy, "updatedAt">;

export function AdminSlaSettingsPage() {
  const { t } = useTranslation();
  const q = useSlaPolicy();
  const update = useUpdateSlaPolicy();
  const { register, handleSubmit, reset, formState } = useForm<Form>();

  useEffect(() => {
    if (q.data) {
      reset({
        hoursHigh: q.data.hoursHigh,
        hoursMedium: q.data.hoursMedium,
        hoursLow: q.data.hoursLow,
        maxEscalationLevels: q.data.maxEscalationLevels,
        cooldownHours: q.data.cooldownHours,
      });
    }
  }, [q.data, reset]);

  const onSubmit = handleSubmit(async (values) => {
    await update.mutateAsync(values);
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className={`flex items-center gap-2 ${pageTitle}`}>
          <Settings className={sectionIconPrimary} aria-hidden />
          {t("adminSla.title")}
        </h1>
        <p className={pageLead}>{t("adminSla.lead")}</p>
        <p className={`mt-2 ${mutedText}`}>{t("adminSla.existingNote")}</p>
      </div>

      {q.isLoading ? <p className={mutedText}>{t("adminSla.loading")}</p> : null}
      {q.isError ? (
        <p className={textError}>{t("adminSla.error", { message: formatApiError(q.error, t) })}</p>
      ) : null}

      {q.data ? (
        <form className={`${cardPadding} space-y-4`} onSubmit={onSubmit}>
          <h2 className={sectionTitle}>{t("adminSla.resolutionHours")}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="hoursHigh">{t("adminSla.hoursHigh")}</Label>
              <Input id="hoursHigh" type="number" min={1} {...register("hoursHigh", { valueAsNumber: true })} />
            </div>
            <div>
              <Label htmlFor="hoursMedium">{t("adminSla.hoursMedium")}</Label>
              <Input id="hoursMedium" type="number" min={1} {...register("hoursMedium", { valueAsNumber: true })} />
            </div>
            <div>
              <Label htmlFor="hoursLow">{t("adminSla.hoursLow")}</Label>
              <Input id="hoursLow" type="number" min={1} {...register("hoursLow", { valueAsNumber: true })} />
            </div>
          </div>

          <h2 className={`pt-2 ${sectionTitle}`}>{t("adminSla.escalation")}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="maxEscalationLevels">{t("adminSla.maxLevels")}</Label>
              <Input
                id="maxEscalationLevels"
                type="number"
                min={1}
                max={10}
                {...register("maxEscalationLevels", { valueAsNumber: true })}
              />
            </div>
            <div>
              <Label htmlFor="cooldownHours">{t("adminSla.cooldown")}</Label>
              <Input id="cooldownHours" type="number" min={1} {...register("cooldownHours", { valueAsNumber: true })} />
            </div>
          </div>

          {update.isSuccess ? <p className={alertSuccess}>{t("adminSla.saved")}</p> : null}
          {update.isError ? (
            <p className={textError}>{t("adminSla.saveError", { message: formatApiError(update.error, t) })}</p>
          ) : null}

          <Button type="submit" disabled={formState.isSubmitting || update.isPending}>
            {update.isPending ? t("adminSla.saving") : t("adminSla.save")}
          </Button>
          <p className={mutedText}>
            {t("adminSla.lastUpdated", { time: new Date(q.data.updatedAt).toLocaleString() })}
          </p>
        </form>
      ) : null}
    </div>
  );
}
