/*
 * useEntry: lets somebody without an account start at once. In the public demo the first thing that needs an account
 * makes a guest and goes on; in the ordinary application it opens the sign-in page.
 */
import { useCallback } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../contexts/auth";
import { useNotification } from "../contexts/notification";
import { DEMO } from "../demo";
import { api, reasonOf } from "../services/api";

export const useEntry = () => {
  const { state, login } = useAuth();
  const { showNotification } = useNotification();
  const navigate = useNavigate();

  /* Answers whether there is an account now. */
  return useCallback(async (): Promise<boolean> => {
    if (state.loggedIn) return true;
    if (!DEMO) {
      navigate("/login");
      return false;
    }
    try {
      const answer = await api.post("/demo/login");
      login({ email: answer.data.user.email, token: answer.data.token });
      return true;
    } catch (error) {
      showNotification(
        "error",
        reasonOf(error, "The guest account could not be made. Try again in a moment."),
      );
      return false;
    }
  }, [state.loggedIn, login, navigate, showNotification]);
};
