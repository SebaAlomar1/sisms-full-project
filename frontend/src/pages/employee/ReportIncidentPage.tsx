import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Send } from "lucide-react";
import { useCreateIncident } from "../../api/hooks/useIncidents";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import { btnLink, pageLead, pageTitle, textError, textarea } from "../../theme/classes";

type Form = { title: string; description: string; location: string };

export function ReportIncidentPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const create = useCreateIncident();
  const { register, handleSubmit, formState } = useForm<Form>({
    defaultValues: { title: "", description: "", location: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    const res = (await create.mutateAsync(values)) as { incident?: { id?: number } };
    const id = res.incident?.id;
    if (id) navigate(`/employee/incidents/${id}`);
    else navigate("/employee/incidents");
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className={pageTitle}>{t("report.title")}</h1>
        <p className={pageLead}>{t("report.lead")}</p>
      </div>
      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <Label htmlFor="title">{t("report.titleField")}</Label>
          <Input id="title" {...register("title", { required: true })} />
        </div>
        <div>
          <Label htmlFor="location">{t("report.location")}</Label>
          <Input id="location" {...register("location", { required: true })} />
        </div>
        <div>
          <Label htmlFor="description">{t("report.description")}</Label>
          <textarea id="description" rows={6} className={textarea} {...register("description", { required: true })} />
        </div>
        {create.isError ? <p className={textError}>{t("report.error")}</p> : null}
        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={formState.isSubmitting || create.isPending} className="inline-flex items-center gap-2">
            <Send className="h-4 w-4" aria-hidden />
            {create.isPending ? t("report.submitting") : t("report.submit")}
          </Button>
          <Link to="/employee/incidents" className={`${btnLink} self-center`}>
            {t("report.cancel")}
          </Link>
        </div>
      </form>
    </div>
  );
}
