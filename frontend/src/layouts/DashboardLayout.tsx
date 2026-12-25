import { Outlet } from "react-router";
import HeaderNav from "../components/HeaderNav/HeaderNav";
import Footer from "../components/Footer";
import { DEMO } from "../demo";

const DashboardLayout = () => (
  <div className="d-flex flex-column min-vh-100">
    <a className="skip-link" href="#main-content">
      Skip to content
    </a>

    <div className="sticky-top z-3">
      <HeaderNav />
    </div>

    {DEMO && (
      <aside className="demo-notice" aria-label="About this demo">
        This is a demo. Guests, their watchlists and their reviews are deleted every night.
      </aside>
    )}

    <main id="main-content" tabIndex={-1} className="flex-grow-1">
      <Outlet />
    </main>

    <Footer />
  </div>
);

export default DashboardLayout;
