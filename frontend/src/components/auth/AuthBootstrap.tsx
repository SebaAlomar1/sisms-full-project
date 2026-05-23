import { useEffect } from "react";
import axios from "axios";
import { api } from "../../api/axios";
import { useAppDispatch, useAppSelector } from "../../hooks/useAppSelector";
import { logout, setCredentials } from "../../store/authSlice";
import type { AuthUser } from "../../types/auth";

type ProfileResponse = {
  id: string;
  email: string;
  role: AuthUser["role"];
};

/** Sync Redux auth from API when a token exists (fixes stale or incomplete localStorage). */
export function AuthBootstrap() {
  const dispatch = useAppDispatch();
  const token = useAppSelector((s) => s.auth.token);
  const user = useAppSelector((s) => s.auth.user);

  useEffect(() => {
    if (!token) return;

    const hasValidUser = Boolean(user?.id && user?.role);
    if (hasValidUser) return;

    let cancelled = false;

    void api
      .get<ProfileResponse>("/api/users/me")
      .then(({ data }) => {
        if (cancelled) return;
        dispatch(
          setCredentials({
            token,
            user: { id: data.id, email: data.email, role: data.role },
          })
        );
      })
      .catch(() => {
        if (cancelled) return;
        dispatch(logout());
      });

    return () => {
      cancelled = true;
    };
  }, [token, user?.id, user?.role, dispatch]);

  useEffect(() => {
    const id = api.interceptors.response.use(
      (res) => res,
      (err) => {
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          dispatch(logout());
        }
        return Promise.reject(err);
      }
    );
    return () => api.interceptors.response.eject(id);
  }, [dispatch]);

  return null;
}
