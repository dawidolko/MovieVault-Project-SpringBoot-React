/* LoginView: the way in. In the public demo one button makes a guest; elsewhere it asks for the address and password. */
import { isAxiosError } from "axios";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../contexts/auth";
import { DEMO } from "../demo";
import { usePage } from "../hooks/usePage";
import { api, reasonOf } from "../services/api";

const LoginView = () => {
  usePage(DEMO ? "Guest account" : "Sign in", "Keep a watchlist and write reviews in MovieVault.");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const send = async (event: FormEvent) => {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const answer = DEMO
        ? await api.post("/demo/login")
        : await api.post("/auth/login", { email, password });
      login({ email: answer.data.user.email, token: answer.data.token });
      navigate("/watchlist", { replace: true });
    } catch (failure) {
      const wrong = isAxiosError(failure) && failure.response?.status === 401;
      setError(
        wrong
          ? "The address or the password is wrong."
          : reasonOf(failure, "Signing in did not work. Try again in a moment."),
      );
      setSending(false);
    }
  };

  return (
    <div className="wrap page narrow">
      <h1>{DEMO ? "Look around as a guest" : "Sign in"}</h1>
      {DEMO && (
        <p className="lead">
          You get an account of your own with three movies on the watchlist. It needs no name and no
          password, and it is deleted tonight.
        </p>
      )}
      <form onSubmit={send} className="form">
        {!DEMO && (
          <>
            <div className="field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>
          </>
        )}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="submit" className="button" disabled={sending}>
            {DEMO ? "Make a guest account" : "Sign in"}
          </button>
          {DEMO && (
            <Link to="/movies" className="button button-quiet">
              Browse without one
            </Link>
          )}
        </div>
      </form>
      {!DEMO && (
        <p>
          No account yet? <Link to="/register">Make one</Link>
        </p>
      )}
    </div>
  );
};

export default LoginView;
