import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import type { TFunction } from "i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../api/axios";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { logout, setCredentials } from "../store/authSlice";
import type { AuthUser } from "../types/auth";
import { homePathForRole } from "../utils/authPaths";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import {
  alertWarning,
  authCard,
  authShell,
  btnLink,
  btnSecondary,
  card,
  mutedText,
  pageTitleLg,
  textError,
} from "../theme/classes";

type Form = { email: string; password: string };

const DEMO_PASSWORD = "Password123!";

const DEMO_ACCOUNTS: { email: string; roleKey: string }[] = [
  { email: "admin@sisms.local", roleKey: "admin.usersRole_ADMIN" },
  { email: "tech@sisms.local", roleKey: "admin.usersRole_TECHNICIAN" },
  { email: "employee@sisms.local", roleKey: "admin.usersRole_EMPLOYEE" },
];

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
  const sessionUser = useAppSelector((s) => s.auth.user);
  const sessionToken = useAppSelector((s) => s.auth.token);
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, setValue, formState } = useForm<Form>({
    defaultValues: { email: "", password: DEMO_PASSWORD },
  });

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
      const roleHome = homePathForRole(data.user.role);
      const target =
        safeFrom && safeFrom !== "/login" && safeFrom !== "/register" ? safeFrom : roleHome;
      navigate(target, { replace: true });
    } catch (e) {
      setError(formatLoginError(e, t));
    }
  });

  const fillDemo = (email: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", DEMO_PASSWORD);
    setError(null);
  };

  return (
    <div className={authShell}>
      <div className={`${authCard} ${card} p-6 sm:p-8 shadow-card-hover`}>
      <h1 className={pageTitleLg}>{t("auth.loginTitle")}</h1>

      {sessionToken && sessionUser ? (
        <div className={`mt-4 ${alertWarning}`}>
          <p className="text-sm">
            {t("auth.currentSession", {
              email: sessionUser.email,
              role: t(`admin.usersRole_${sessionUser.role}`),
            })}
          </p>
          <button
            type="button"
            className={`${btnSecondary} mt-2`}
            onClick={() => dispatch(logout())}
          >
            {t("auth.logoutToSwitch")}
          </button>
        </div>
      ) : null}

      <div className={`mt-4 ${card} space-y-2 p-4`}>
        <p className="text-sm font-medium text-text-main">{t("auth.demoAccountsTitle")}</p>
        <p className={mutedText}>
          {t("auth.demoPassword", { password: DEMO_PASSWORD })}
        </p>
        <ul className="space-y-1.5">
          {DEMO_ACCOUNTS.map((acc) => (
            <li key={acc.email}>
              <button
                type="button"
                className={`${btnLink} text-start`}
                onClick={() => fillDemo(acc.email)}
              >
                {acc.email}{" "}
                <span className="text-text-muted">({t(acc.roleKey)})</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form className="mt-6 space-y-4" onSubmit={onSubmit}>
        <div>
          <Label htmlFor="email">{t("auth.email")}</Label>
          <Input id="email" type="email" autoComplete="email" {...register("email", { required: true })} />
        </div>
        <div>
          <Label htmlFor="password">{t("auth.password")}</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            {...register("password", { required: true })}
          />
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
    </div>
  );
}
