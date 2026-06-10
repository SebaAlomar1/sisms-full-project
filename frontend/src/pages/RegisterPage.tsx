import { useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import type { TFunction } from "i18next";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Building2, LockKeyhole, Mail, UserRound } from "lucide-react";
import { api } from "../api/axios";
import { useAppDispatch } from "../hooks/useAppSelector";
import { setCredentials } from "../store/authSlice";
import type { AuthUser } from "../types/auth";
import { homePathForRole } from "../utils/authPaths";
import { AuthScreenShell } from "../components/auth/AuthScreenShell";
import { PublicIconField, PublicPasswordField } from "../components/public/PublicUi";

type Form = {
  fullName: string;
  email: string;
  password: string;
  department: string;
};

function formatError(e: unknown, t: TFunction): string {
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") return t("errors.networkShort");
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

  const processRegister = handleSubmit(async (values) => {
    setError(null);
    try {
      const { data } = await api.post<{ user: AuthUser }>("/api/auth/register", {
        ...values,
        email: values.email.trim(),
      });
      dispatch(setCredentials({ user: data.user }));
      navigate(homePathForRole(data.user.role), { replace: true });
    } catch (e) {
      setError(formatError(e, t));
    }
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void processRegister(event);
  };

  const isBusy = formState.isSubmitting;
  const fullName = register("fullName", { required: true });
  const email = register("email", { required: true });
  const department = register("department", { required: true });
  const password = register("password", { required: true, minLength: 8 });

  return (
    <AuthScreenShell
      ariaBusy={isBusy}
      title={t("auth.registerTitle")}
      hint={t("auth.registerHint")}
      variant="register"
    >
      <form className="portal-auth-form" onSubmit={onSubmit} noValidate autoComplete="off">
        <PublicIconField
          id="fullName"
          autoComplete="name"
          icon={UserRound}
          label={t("auth.fullName")}
          placeholder={t("auth.fullName")}
          name={fullName.name}
          ref={fullName.ref}
          onBlur={fullName.onBlur}
          onChange={fullName.onChange}
        />
        <PublicIconField
          id="department"
          icon={Building2}
          label={t("auth.department")}
          placeholder={t("auth.departmentPlaceholder")}
          name={department.name}
          ref={department.ref}
          onBlur={department.onBlur}
          onChange={department.onChange}
        />
        <PublicIconField
          id="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          icon={Mail}
          label={t("auth.email")}
          placeholder={t("auth.emailPlaceholder")}
          name={email.name}
          ref={email.ref}
          onBlur={email.onBlur}
          onChange={email.onChange}
        />
        <PublicPasswordField
          id="password"
          autoComplete="new-password"
          icon={LockKeyhole}
          label={t("auth.passwordMin")}
          placeholder={t("auth.passwordPlaceholder")}
          name={password.name}
          ref={password.ref}
          onBlur={password.onBlur}
          onChange={password.onChange}
        />

        {error ? <p className="portal-alert portal-alert--error">{error}</p> : null}

        <button type="submit" className="portal-auth-submit" disabled={isBusy}>
          {isBusy ? t("auth.creating") : t("auth.createAccount")}
        </button>
      </form>

      <p className="portal-auth-footer">
        {t("auth.haveAccount")}{" "}
        <Link className="portal-auth-link" to="/login">
          {t("auth.signInLink")}
        </Link>
      </p>
    </AuthScreenShell>
  );
}
