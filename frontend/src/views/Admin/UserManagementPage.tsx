/* UserManagementPage: the accounts, for administrators: the role of each, and deleting one after a question. */
import { useState } from "react";
import ConfirmDialog from "../../components/ConfirmDialog";
import Icon from "../../components/Icon";
import { Failed } from "../../components/Message";
import { useNotification } from "../../contexts/notification";
import { useLoad } from "../../hooks/useLoad";
import { usePage } from "../../hooks/usePage";
import { api, reasonOf } from "../../services/api";
import type { Page } from "../../types";

type Account = { id: number; firstName: string; lastName: string; email: string; roleName: string };
const ROLES = { USER: "Viewer", CRITIC: "Critic", ADMIN: "Administrator" };

const UserManagementPage = () => {
  usePage("Accounts");
  const [page, setPage] = useState(0);
  const { data, failure, reload } = useLoad<Page<Account>>("/admin/users", { page, size: 20 });
  const [deleting, setDeleting] = useState<Account | null>(null);
  const { showNotification } = useNotification();

  const changeRole = async (account: Account, roleName: string) => {
    try {
      await api.put(`/admin/users/${account.id}/role`, { roleName });
      showNotification("success", `${account.firstName} ${account.lastName} has a new role.`);
    } catch {
      showNotification("error", "The role was not changed. Try again.");
    }
    reload();
  };

  const remove = async (account: Account) => {
    setDeleting(null);
    try {
      await api.delete(`/admin/users/${account.id}`);
      showNotification(
        "success",
        `The account of ${account.firstName} ${account.lastName} is deleted.`,
      );
      reload();
    } catch (error) {
      showNotification("error", reasonOf(error, "The account was not deleted. Try again."));
    }
  };

  if (failure)
    return (
      <div className="wrap page">
        <Failed what="The accounts" retry={reload} />
      </div>
    );

  return (
    <div className="wrap page">
      <div className="page-head">
        <h1>Accounts</h1>
      </div>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Accounts">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Role</th>
              <th scope="col">
                <span className="sr-only">Delete</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data?.content.map((account) => (
              <tr key={account.id}>
                <td>
                  {account.firstName} {account.lastName}
                </td>
                <td>{account.email}</td>
                <td>
                  <select
                    aria-label={`Role of ${account.firstName} ${account.lastName}`}
                    value={account.roleName}
                    onChange={(event) => changeRole(account, event.target.value)}
                  >
                    {Object.entries(ROLES).map(([role, label]) => (
                      <option key={role} value={role}>
                        {label}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <button
                    type="button"
                    className="icon-button"
                    aria-label={`Delete the account of ${account.firstName} ${account.lastName}`}
                    onClick={() => setDeleting(account)}
                  >
                    <Icon name="trash" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && data.totalPages > 1 && (
        <nav className="pages" aria-label="Pages of accounts">
          <button
            type="button"
            className="button button-quiet"
            disabled={page === 0}
            onClick={() => setPage(page - 1)}
          >
            <Icon name="chevron-left" /> Back
          </button>
          <span>
            Page {page + 1} of {data.totalPages}
          </span>
          <button
            type="button"
            className="button button-quiet"
            disabled={page >= data.totalPages - 1}
            onClick={() => setPage(page + 1)}
          >
            Next <Icon name="chevron-right" />
          </button>
        </nav>
      )}
      {deleting && (
        <ConfirmDialog
          title={`Delete the account of ${deleting.firstName} ${deleting.lastName}?`}
          text="The reviews and the watchlist go with it. Nothing can be brought back."
          action="Delete the account"
          onConfirm={() => remove(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
};

export default UserManagementPage;
