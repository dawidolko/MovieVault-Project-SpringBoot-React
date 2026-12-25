/*
 * NeedsAccount: stands in front of a page that belongs to an account. In the public demo one button makes a guest and
 * the page opens; the ordinary application goes to the sign-in page. "admin" lets administrators through only, except
 * that guests of the demo may read the pages marked "open" (deploy/README.md).
 */
import { ReactNode, useState } from "react";
import { Navigate } from "react-router";
import { useAuth } from "../contexts/auth";
import { useUser } from "../contexts/user";
import { DEMO } from "../demo";
import { useEntry } from "../hooks/useEntry";
import { usePage } from "../hooks/usePage";
import Message from "./Message";

type Props = { children: ReactNode; title: string; why: string; admin?: boolean; open?: boolean };

const Gate = ({ title, why }: { title: string; why: string }) => {
  usePage(title, why);
  const enter = useEntry();
  const [busy, setBusy] = useState(false);
  return (
    <div className="wrap page">
      <Message title={title} heading="h1">
        <p>{why}</p>
        <button
          type="button"
          className="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await enter();
            setBusy(false);
          }}
        >
          Go on as a guest
        </button>
        <p className="small">No name, no password. The account is deleted tonight.</p>
      </Message>
    </div>
  );
};

const NeedsAccount = ({ children, title, why, admin = false, open = false }: Props) => {
  const { state } = useAuth();
  const { userRoleName, loading } = useUser();
  if (!state.loggedIn)
    return DEMO ? <Gate title={title} why={why} /> : <Navigate to="/login" replace />;
  if (loading)
    return (
      <div className="wrap page" aria-busy="true">
        <div className="skeleton skeleton-row" />
      </div>
    );
  if (admin && userRoleName !== "ADMIN" && !(DEMO && open)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

export default NeedsAccount;
