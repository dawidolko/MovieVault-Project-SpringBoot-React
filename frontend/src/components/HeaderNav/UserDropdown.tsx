import { useUser } from "../../contexts/user";
import { Link } from "react-router";

const UserDropdown = ({ handleLogout }: { handleLogout: () => void }) => {
  const { userFirstName, userLastName, userAvatarUrl, userRoleName } = useUser();

  return (
    <div className="nav-item dropdown">
      <button type="button" className="nav-link d-flex lh-1 text-reset p-0 border-0 bg-transparent" data-bs-toggle="dropdown" aria-expanded="false" aria-label={`Account of ${userFirstName} ${userLastName}`}>
        <span
          className="avatar avatar-sm rounded-circle"
          style={userAvatarUrl ? { backgroundImage: `url(${userAvatarUrl})` } : {}}
        >
          {!userAvatarUrl && (userFirstName?.[0] ?? "U")}
        </span>
        <div className="d-block d-lg-none d-xl-block ps-2 text-start">
          <div>{userFirstName} {userLastName}</div>
          <div className="mt-1 small text-secondary">{userRoleName}</div>
        </div>
      </button>
      <div className="dropdown-menu dropdown-menu-end dropdown-menu-arrow">
        <Link to="/settings" className="dropdown-item">
          <i className="ti ti-settings me-2" /> Settings
        </Link>
        <div className="dropdown-divider" />
        <button type="button" className="dropdown-item" onClick={handleLogout}>
          <i className="ti ti-logout me-2" /> Logout
        </button>
      </div>
    </div>
  );
};

export default UserDropdown;
