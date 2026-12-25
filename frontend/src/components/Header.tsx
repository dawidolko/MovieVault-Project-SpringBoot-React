/*
 * Header: the bar that stays at the top of every page: the name, the pages, the search, the theme and the account. On a
 * phone the pages and the account move into a menu that closes after a choice, with Escape and when the page changes.
 */
import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../contexts/auth";
import { useNotification } from "../contexts/notification";
import { useTheme } from "../contexts/theme";
import { useUser } from "../contexts/user";
import { useWatchlist } from "../contexts/watchlist";
import { DEMO } from "../demo";
import Icon from "./Icon";

export const Logo = () => (
  <svg className="logo" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
    <rect width="32" height="32" rx="4" />
    <path d="M6 16h20" />
    <circle cx="21.5" cy="16" r="5" className="logo-critics" />
    <circle cx="10.5" cy="16" r="4" className="logo-viewers" />
  </svg>
);

const Header = () => {
  const { state, logout } = useAuth();
  const { userRoleName, userFirstName, userLastName } = useUser();
  const { items } = useWatchlist();
  const { currentTheme, toggleTheme } = useTheme();
  const { showNotification } = useNotification();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const [words, setWords] = useState("");

  useEffect(() => setOpen(false), [pathname]);
  useEffect(
    () => setWords(pathname === "/movies" ? (params.get("search") ?? "") : ""),
    [pathname, params],
  );

  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [open]);

  const search = (event: FormEvent) => {
    event.preventDefault();
    navigate(words.trim() ? `/movies?search=${encodeURIComponent(words.trim())}` : "/movies");
  };

  const leave = () => {
    logout();
    navigate("/");
    showNotification("info", DEMO ? "The guest account is closed." : "You are signed out.");
  };

  return (
    <header className="header">
      <div className="wrap header-row">
        <Link to="/" className="brand">
          <Logo />
          <span>MovieVault</span>
        </Link>

        <nav id="menu" className={open ? "menu menu-open" : "menu"} aria-label="Main">
          <ul>
            <li>
              <NavLink to="/movies">Movies</NavLink>
            </li>
            <li>
              <NavLink to="/watchlist">
                Watchlist
                {items.length > 0 && <span className="menu-count">{items.length}</span>}
              </NavLink>
            </li>
            <li>
              <NavLink to="/my-reviews">My reviews</NavLink>
            </li>
            {(userRoleName === "ADMIN" || DEMO) && (
              <li>
                <NavLink to="/admin">Statistics</NavLink>
              </li>
            )}
          </ul>
          <ul className="menu-account">
            {state.loggedIn ? (
              <>
                <li>
                  <NavLink to="/settings">
                    {`${userFirstName} ${userLastName}`.trim() || "Account"}
                  </NavLink>
                </li>
                <li>
                  <button type="button" onClick={leave}>
                    Sign out
                  </button>
                </li>
              </>
            ) : (
              <li>
                <NavLink to="/login">{DEMO ? "Guest account" : "Sign in"}</NavLink>
              </li>
            )}
          </ul>
        </nav>

        <form className="header-search" role="search" onSubmit={search}>
          <Icon name="search" size={18} />
          <input
            type="search"
            maxLength={100}
            aria-label="Search movies, directors and actors"
            placeholder="Title, director, actor"
            value={words}
            onChange={(event) => setWords(event.target.value)}
          />
        </form>

        <div className="header-buttons">
          <Link
            to="/movies"
            className="icon-button header-search-link"
            aria-label="Search the movies"
          >
            <Icon name="search" />
          </Link>
          <button
            type="button"
            className="icon-button"
            onClick={toggleTheme}
            aria-label={currentTheme === "dark" ? "Use the light theme" : "Use the dark theme"}
          >
            <Icon name={currentTheme === "dark" ? "sun" : "moon"} />
          </button>
          <button
            ref={menuButton}
            type="button"
            className="icon-button menu-button"
            aria-expanded={open}
            aria-controls="menu"
            aria-label="Menu"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "x" : "menu-2"} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
