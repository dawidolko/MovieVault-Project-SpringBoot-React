/* RegisterView: a new account. The API checks the same rules again and its answer is shown beside the form. */
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../contexts/auth";
import { usePage } from "../hooks/usePage";
import { api, reasonOf } from "../services/api";

const RegisterView = () => {
  usePage("New account", "Make an account to keep a watchlist and write reviews in MovieVault.");
  const [person, setPerson] = useState({ firstName: "", lastName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const send = async (event: FormEvent) => {
    event.preventDefault();
    setSending(true);
    setError("");
    try {
      const answer = await api.post("/auth/register", person);
      login({ email: answer.data.user.email, token: answer.data.token });
      navigate("/watchlist", { replace: true });
    } catch (failure) {
      setError(reasonOf(failure, "The account was not made. Try again in a moment."));
      setSending(false);
    }
  };

  const field = (
    name: keyof typeof person,
    label: string,
    type: string,
    autoComplete: string,
    more = {},
  ) => (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        type={type}
        autoComplete={autoComplete}
        value={person[name]}
        onChange={(event) => setPerson({ ...person, [name]: event.target.value })}
        required
        {...more}
      />
    </div>
  );

  return (
    <div className="wrap page narrow">
      <h1>New account</h1>
      <form onSubmit={send} className="form">
        {field("firstName", "First name", "text", "given-name")}
        {field("lastName", "Last name", "text", "family-name")}
        {field("email", "Email address", "email", "email")}
        {field("password", "Password, at least 8 characters", "password", "new-password", {
          minLength: 8,
        })}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="submit" className="button" disabled={sending}>
            Make the account
          </button>
        </div>
      </form>
      <p>
        Already have one? <Link to="/login">Sign in</Link>
      </p>
    </div>
  );
};

export default RegisterView;
