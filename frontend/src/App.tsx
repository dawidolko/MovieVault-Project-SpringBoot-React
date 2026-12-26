/* App: which page stands at which address. The page of somebody else's account opens only after signing in.
   AdminDashboard: The charts are larger than the rest of the application, so only this page loads them. */
import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import Layout from "./components/Layout";
import NeedsAccount from "./components/NeedsAccount";
import { useAuth } from "./contexts/auth";
import { DEMO } from "./demo";
import HomeView from "./views/HomeView";
import LoginView from "./views/LoginView";
import MovieDetailView from "./views/MovieDetailView";
import MoviesView from "./views/MoviesView";
import MyReviewsView from "./views/MyReviewsView";
import NotFoundView from "./views/NotFoundView";
import PersonView from "./views/PersonView";
import RegisterView from "./views/RegisterView";
import SettingsView from "./views/SettingsView";
import WatchlistView from "./views/WatchlistView";

const AdminDashboard = lazy(() => import("./views/Admin/AdminDashboard"));
const UserManagementPage = lazy(() => import("./views/Admin/UserManagementPage"));

const App = () => {
  const { state } = useAuth();
  if (state.loading) return null;

  return (
    <Suspense fallback={<div className="wrap page" aria-busy="true" />}>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomeView />} />
          <Route path="/movies" element={<MoviesView />} />
          <Route path="/movies/:id" element={<MovieDetailView />} />
          <Route path="/people/:id" element={<PersonView />} />
          <Route
            path="/watchlist"
            element={
              DEMO ? (
                <WatchlistView />
              ) : (
                <NeedsAccount title="Watchlist" why="">
                  <WatchlistView />
                </NeedsAccount>
              )
            }
          />
          <Route
            path="/my-reviews"
            element={
              DEMO ? (
                <MyReviewsView />
              ) : (
                <NeedsAccount title="My reviews" why="">
                  <MyReviewsView />
                </NeedsAccount>
              )
            }
          />
          <Route
            path="/settings"
            element={
              <NeedsAccount title="Settings" why="Settings belong to an account.">
                <SettingsView />
              </NeedsAccount>
            }
          />
          <Route
            path="/admin"
            element={
              <NeedsAccount
                admin
                open
                title="Statistics"
                why="The numbers an administrator sees: movies, reviews by month and the most active reviewers. In this demo a guest may read them."
              >
                <AdminDashboard />
              </NeedsAccount>
            }
          />
          <Route
            path="/admin/users"
            element={
              <NeedsAccount
                admin
                title="Accounts"
                why="The list of accounts is for administrators."
              >
                <UserManagementPage />
              </NeedsAccount>
            }
          />
          <Route
            path="/login"
            element={state.loggedIn ? <Navigate to="/watchlist" replace /> : <LoginView />}
          />
          <Route
            path="/register"
            element={
              state.loggedIn || DEMO ? (
                <Navigate to={state.loggedIn ? "/watchlist" : "/login"} replace />
              ) : (
                <RegisterView />
              )
            }
          />
          <Route path="*" element={<NotFoundView />} />
        </Route>
      </Routes>
    </Suspense>
  );
};

export default App;
