import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { LockKeyhole, UserRound } from "lucide-react";
import { api } from "../api/axios";
import { AuthScreenShell } from "../components/auth/AuthScreenShell";
import { PublicIconField } from "../components/public/PublicUi";
import { signOut } from "../api/authSession";
import { useAppDispatch, useAppSelector } from "../hooks/useAppSelector";
import { setCredentials } from "../store/authSlice";
import type { AuthUser } from "../types/auth";
import { homePathForRole } from "../utils/authPaths";

type Form = { loginIdentifier: string; password: string };

function formatLoginError(e: unknown, t: (key: string, options?: Record<string, unknown>) => string): string {
  if (axios.isAxiosError(e)) {
    if (e.code === "ERR_NETWORK" || e.message === "Network Error") return t("errors.network");
    const body = e.response?.data as { error?: { message?: string; details?: unknown } } | undefined;
    if (body?.error?.message === "Validation failed" && body.error.details) {
      return t("errors.validation", { details: JSON.stringify(body.error.details) });
    }
    if (e.response?.status === 401) return t("auth.invalidCredentials");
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
  const sessionStatus = useAppSelector((s) => s.auth.status);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const loginInFlightRef = useRef(false);
  const { register, getValues, trigger } = useForm<Form>({
    defaultValues: { loginIdentifier: "", password: "" },
  });

  const resolvePostLoginPath = useCallback(
    (role: AuthUser["role"]) => {
      const from = (location.state as { from?: string } | null)?.from;
      const safeFrom = from && from.startsWith("/") && !from.startsWith("//") ? from : null;
      const roleHome = homePathForRole(role);
      return safeFrom && safeFrom !== "/login" && safeFrom !== "/register" ? safeFrom : roleHome;
    },
    [location.state]
  );

  const runLogin = useCallback(async () => {
    if (loginInFlightRef.current || isSubmitting) return;
    const valid = await trigger();
    if (!valid) return;

    const values = getValues();
    loginInFlightRef.current = true;
    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const { data } = await api.post<{ user: AuthUser }>(
        "/api/auth/login",
        { email: values.loginIdentifier.trim(), password: values.password },
        { headers: { Accept: "application/json", "Content-Type": "application/json" } }
      );
      dispatch(setCredentials({ user: data.user }));
      setSuccessMessage(t("auth.loginSuccess"));
      const target = resolvePostLoginPath(data.user.role);
      window.setTimeout(() => {
        navigate(target, { replace: true });
        loginInFlightRef.current = false;
        setIsSubmitting(false);
      }, 400);
    } catch (e) {
      setError(formatLoginError(e, t));
      loginInFlightRef.current = false;
      setIsSubmitting(false);
    }
  }, [dispatch, getValues, isSubmitting, navigate, resolvePostLoginPath, t, trigger]);

  useEffect(() => {
    if (sessionStatus === "unknown") return;
    if (!sessionUser?.role) return;
    if (loginInFlightRef.current || isSubmitting) return;
    navigate(resolvePostLoginPath(sessionUser.role), { replace: true });
  }, [sessionStatus, sessionUser?.role, isSubmitting, navigate, resolvePostLoginPath]);

  const emailReg = register("loginIdentifier", { required: true });
  const passwordReg = register("password", { required: true });

  return (
    <AuthScreenShell ariaBusy={isSubmitting} title={t("auth.loginTitle")} variant="login">
      {sessionStatus === "authenticated" && sessionUser ? (
        <div className="portal-alert portal-alert--warning">
          <p>
            {t("auth.currentSession", {
              email: sessionUser.email,
              role: t(`admin.usersRole_${sessionUser.role}`),
            })}
          </p>
          <button
            type="button"
            className="portal-alert__action"
            onClick={() => void signOut(dispatch)}
          >
            {t("auth.logoutToSwitch")}
          </button>
        </div>
      ) : null}

      <div
        role="form"
        aria-label={t("auth.loginTitle")}
        className="portal-auth-form"
        onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            void runLogin();
          }
        }}
      >
        <PublicIconField
          id="login-identifier"
          type="text"
          inputMode="email"
          autoComplete="username"
          icon={UserRound}
          label={t("auth.email")}
          placeholder={t("auth.emailPlaceholder")}
          name={emailReg.name}
          ref={emailReg.ref}
          onBlur={emailReg.onBlur}
          onChange={emailReg.onChange}
        />
        <PublicIconField
          id="password"
          type="password"
          autoComplete="current-password"
          icon={LockKeyhole}
          label={t("auth.password")}
          placeholder={t("auth.passwordPlaceholder")}
          name={passwordReg.name}
          ref={passwordReg.ref}
          onBlur={passwordReg.onBlur}
          onChange={passwordReg.onChange}
        />

        {error ? <p className="portal-alert portal-alert--error">{error}</p> : null}
        {successMessage ? <p className="portal-alert portal-alert--success">{successMessage}</p> : null}

        <button type="button" className="portal-auth-submit" disabled={isSubmitting} onClick={() => void runLogin()}>
          {isSubmitting ? t("auth.signingIn") : t("auth.signIn")}
        </button>
      </div>

      <p className="portal-auth-footer">
        {t("auth.needAccount")}{" "}
        <Link className="portal-auth-link" to="/register">
          {t("auth.registerEmployee")}
        </Link>
      </p>
    </AuthScreenShell>
  );
}
