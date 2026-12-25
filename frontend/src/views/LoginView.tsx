import { useState } from "react";
import { api } from "../services/api";
import { useAuth } from "../contexts/auth";
import { useNavigate, Link } from "react-router";
import { useNotification } from "../contexts/notification";
import { DEMO } from "../demo";

const LoginView = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = DEMO ? await api.post("/demo/login") : await api.post("/auth/login", { email, password });
      login({ email: res.data.user.email, token: res.data.token });
      showNotification("success", DEMO ? "Welcome! You are a guest with an account of your own." : "Successfully logged in!");
      navigate("/", { replace: true });
    } catch (err: any) {
      const reason = err.response?.status === 401 ? "Invalid email or password." : err.response?.data?.error;
      showNotification("error", reason || "Signing in did not work. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page page-center">
      <div className="container container-tight py-4">
        <div className="text-center mb-4">
          <Link to="/" className="navbar-brand navbar-brand-autodark">
            <h1 className="mb-0">
              <i className="ti ti-movie text-primary me-2" />
              MovieVault
            </h1>
          </Link>
        </div>
        <div className="card card-md">
          <div className="card-body">
            <h2 className="h2 text-center mb-4">{DEMO ? "Look around as a guest" : "Login to your account"}</h2>
            <form onSubmit={handleSubmit}>
              {DEMO ? (
                <p className="text-secondary mb-0">
                  No password is needed. You get an account of your own with three movies on the watchlist, and it is
                  deleted tonight.
                </p>
              ) : (
                <>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="email">Email address</label>
                    <input
                      id="email"
                      type="email"
                      className="form-control"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label" htmlFor="password">Password</label>
                    <input
                      id="password"
                      type="password"
                      className="form-control"
                      placeholder="Your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </>
              )}
              <div className="form-footer">
                <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                  {loading ? (
                    <span className="spinner-border spinner-border-sm me-2" />
                  ) : (
                    <i className="ti ti-login me-2" />
                  )}
                  {DEMO ? "Enter the demo" : "Sign in"}
                </button>
              </div>
            </form>
          </div>
        </div>
        <div className="text-center text-secondary mt-3">
          {DEMO ? (
            <Link to="/movies">Browse without an account</Link>
          ) : (
            <>
              Don't have an account? <Link to="/register">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default LoginView;
