import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import type { TFunction } from "i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../api/axios";
import { useAppDispatch } from "../hooks/useAppSelector";
import { setCredentials } from "../store/authSlice";
import type { AuthUser } from "../types/auth";
import { homePathForRole } from "../utils/authPaths";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { authCard, btnLink, mutedText, pageTitleLg, textError } from "../theme/classes";

type Form = { email: string; password: string };

function formatLoginError(e: unknown, t: TFunction): string {
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") {
      return t("errors.network");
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

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState } = useForm<Form>({ defaultValues: { email: "", password: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setError(null);
    try {
      const { data } = await api.post<{ token: string; user: AuthUser }>("/api/auth/login", {
        email: values.email.trim(),
        password: values.password,
      });
      dispatch(setCredentials({ token: data.token, user: data.user }));
      const from = (location.state as { from?: string } | null)?.from;
      const safeFrom = from && from.startsWith("/") && !from.startsWith("//") ? from : null;
      navigate(safeFrom ?? homePathForRole(data.user.role), { replace: true });
    } catch (e) {
      setError(formatLoginError(e, t));
    }
  });

  return (
    <div className={authCard}>
      <h1 className={pageTitleLg}>{t("auth.loginTitle")}</h1>
      <p className={`mt-2 ${mutedText}`}>
        {t("auth.loginSeed", { email: "admin@sisms.local", password: "Password123!" })}
      </p>
      <form className="mt-8 space-y-4" onSubmit={onSubmit}>
        <div>
          <Label htmlFor="email">{t("auth.email")}</Label>
          <Input id="email" type="email" autoComplete="email" {...register("email", { required: true })} />
        </div>
        <div>
          <Label htmlFor="password">{t("auth.password")}</Label>
          <Input id="password" type="password" autoComplete="current-password" {...register("password", { required: true })} />
        </div>
        {error ? <p className={textError}>{error}</p> : null}
        <Button type="submit" disabled={formState.isSubmitting}>
          {formState.isSubmitting ? t("auth.signingIn") : t("auth.signIn")}
        </Button>
      </form>
      <p className={`mt-6 ${mutedText}`}>
        {t("auth.needAccount")}{" "}
        <Link className={btnLink} to="/register">
          {t("auth.registerEmployee")}
        </Link>
      </p>
      <p className={`mt-3 ${mutedText}`}>
        {t("auth.visitorKb")}{" "}
        <Link className={btnLink} to="/kb">
          {t("auth.kbLink")}
        </Link>
        .
      </p>
      <p className={`mt-4 text-center ${mutedText}`}>
        <Link className="hover:text-text-main" to="/">
          {t("auth.backHome")}
        </Link>
      </p>
    </div>
  );
}
