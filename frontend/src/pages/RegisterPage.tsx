import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import type { TFunction } from "i18next";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../api/axios";
import { useAppDispatch } from "../hooks/useAppSelector";
import { setCredentials } from "../store/authSlice";
import type { AuthUser } from "../types/auth";
import { homePathForRole } from "../utils/authPaths";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { authCard, authShell, btnLink, card, mutedText, pageTitleLg, textError } from "../theme/classes";

type Form = {
  fullName: string;
  email: string;
  password: string;
  department: string;
};

function formatError(e: unknown, t: TFunction): string {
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

export function RegisterPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<Form>({
    defaultValues: { fullName: "", email: "", password: "", department: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      const { data } = await api.post<{ token: string; user: AuthUser }>("/api/auth/register", {
        ...values,
        email: values.email.trim(),
      });
      dispatch(setCredentials({ token: data.token, user: data.user }));
      navigate(homePathForRole(data.user.role), { replace: true });
    } catch (e) {
      setError(formatError(e, t));
    }
  });

  return (
    <div className={authShell}>
      <div className={`${authCard} ${card} p-6 sm:p-8 shadow-card-hover`}>
      <h1 className={pageTitleLg}>{t("auth.registerTitle")}</h1>
      <p className={`mt-2 ${mutedText}`}>{t("auth.registerHint")}</p>
      <form className="mt-8 space-y-4" onSubmit={onSubmit}>
        <div>
          <Label htmlFor="fullName">{t("auth.fullName")}</Label>
          <Input id="fullName" autoComplete="name" {...register("fullName", { required: true })} />
        </div>
        <div>
          <Label htmlFor="email">{t("auth.email")}</Label>
          <Input id="email" type="email" autoComplete="email" {...register("email", { required: true })} />
        </div>
        <div>
          <Label htmlFor="department">{t("auth.department")}</Label>
          <Input id="department" {...register("department", { required: true })} />
        </div>
        <div>
          <Label htmlFor="password">{t("auth.passwordMin")}</Label>
          <Input id="password" type="password" autoComplete="new-password" {...register("password", { required: true, minLength: 8 })} />
        </div>
        {error ? <p className={textError}>{error}</p> : null}
        <Button type="submit" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? t("auth.creating") : t("auth.createAccount")}
        </Button>
      </form>
      <p className={`mt-6 ${mutedText}`}>
        {t("auth.haveAccount")}{" "}
        <Link className={btnLink} to="/login">
          {t("auth.signInLink")}
        </Link>
      </p>
      <p className={`mt-4 text-center ${mutedText}`}>
        <Link className="hover:text-text-main" to="/">
          {t("auth.backHome")}
        </Link>
      </p>
      </div>
    </div>
  );
}
