/*
 * AuthInterceptor: signs out and opens the sign-in page when the API refuses the session. The demo forgets its guests
 * every night, so there the same page opens again without the old guest.
 */
import { useEffect } from "react";
import { DEMO } from "../demo";
import { useAuth } from "../contexts/auth";
import { setupAuthInterceptor } from "../services/setupAxiosAuth";
import { createAxiosInstance } from "../services/api";
import { useNavigate } from "react-router";

export const AuthInterceptor = (): null => {
  const { state, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const instance = createAxiosInstance();
    setupAuthInterceptor(instance, {
      onUnauthorized: () => {
        const hadSession = localStorage.getItem("token") !== null;
        logout();
        if (!DEMO) navigate("/login", { replace: true });
        else if (hadSession) window.location.reload();
      },
    });
  }, [state.user, logout, navigate]);

  return null;
};
