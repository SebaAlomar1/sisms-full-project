import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import type { TFunction } from "i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "framer-motion";
import { api } from "../api/axios";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { logout, setCredentials } from "../store/authSlice";
import type { AuthUser } from "../types/auth";
import { homePathForRole } from "../utils/authPaths";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import {
  alertWarning,
  btnLink,
  btnSecondary,
  loginCard,
  loginDemoBox,
  loginLogoWrap,
  loginPageShell,
  loginSubmitBtn,
  loginSubtitle,
  loginTitle,
  mutedText,
  textError,
} from "../theme/classes";
import { fadeUp } from "../theme/motion";

type Form = { email: string; password: string };

const DEMO_PASSWORD = "Password123!";

const DEMO_ACCOUNTS: { email: string; roleKey: string }[] = [
  { email: "admin@sisms.local", roleKey: "admin.usersRole_ADMIN" },
  { email: "tech-it@sisms.local", roleKey: "admin.usersRole_TECHNICIAN" },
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
  const reduceMotion = useReducedMotion();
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
    <div className={loginPageShell}>
      <motion.div
        className={`${loginCard} w-full`}
        initial={reduceMotion ? false : "hidden"}
        animate={reduceMotion ? false : "visible"}
        variants={reduceMotion ? undefined : fadeUp}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className={loginLogoWrap} aria-hidden>
          S
        </div>
        <h1 className={loginTitle}>{t("auth.loginTitle")}</h1>
        <p className={loginSubtitle}>{t("home.subtitle")}</p>

        {sessionToken && sessionUser ? (
          <div className={`mt-6 ${alertWarning}`}>
            <p className="text-sm">
              {t("auth.currentSession", {
                email: sessionUser.email,
                role: t(`admin.usersRole_${sessionUser.role}`),
              })}
            </p>
            <button
              type="button"
              className={`${btnSecondary} mt-3 w-full justify-center`}
              onClick={() => dispatch(logout())}
            >
              {t("auth.logoutToSwitch")}
            </button>
          </div>
        ) : null}

        <div className={loginDemoBox}>
          <p className="text-sm font-semibold text-text-main">{t("auth.demoAccountsTitle")}</p>
          <p className={`mt-1 ${mutedText}`}>{t("auth.demoPassword", { password: DEMO_PASSWORD })}</p>
          <ul className="mt-3 space-y-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <li key={acc.email}>
                <button
                  type="button"
                  className={`${btnLink} w-full rounded-lg px-2 py-1.5 text-start hover:bg-primary-soft`}
                  onClick={() => fillDemo(acc.email)}
                >
                  <span className="font-medium">{acc.email}</span>
                  <span className="ms-1 text-text-muted">({t(acc.roleKey)})</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <form className="mt-8 space-y-4" onSubmit={onSubmit}>
          <div>
            <Label htmlFor="email">{t("auth.email")}</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              className="mt-1.5"
              {...register("email", { required: true })}
            />
          </div>
          <div>
            <Label htmlFor="password">{t("auth.password")}</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              className="mt-1.5"
              {...register("password", { required: true })}
            />
          </div>
          {error ? <p className={textError}>{error}</p> : null}
          <button type="submit" className={loginSubmitBtn} disabled={formState.isSubmitting}>
            {formState.isSubmitting ? t("auth.signingIn") : t("auth.signIn")}
          </button>
        </form>

        <p className={`mt-6 text-center text-sm ${mutedText}`}>
          {t("auth.needAccount")}{" "}
          <Link className={btnLink} to="/register">
            {t("auth.registerEmployee")}
          </Link>
        </p>
        <p className={`mt-3 text-center text-sm ${mutedText}`}>
          {t("auth.visitorKb")}{" "}
          <Link className={btnLink} to="/kb">
            {t("auth.kbLink")}
          </Link>
        </p>
        <p className={`mt-6 text-center text-sm ${mutedText}`}>
          <Link className="font-medium text-text-secondary transition-colors hover:text-primary" to="/">
            {t("auth.backHome")}
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
