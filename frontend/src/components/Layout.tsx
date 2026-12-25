/* Layout: what every page has around it. A new page starts at its top, and a screen reader is told its name. */
import { useEffect, useRef } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router";
import { DEMO } from "../demo";
import Footer from "./Footer";
import Header from "./Header";

const Layout = () => {
  const { pathname } = useLocation();
  const how = useNavigationType();
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (how !== "POP") window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname, how]);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to the content
      </a>
      <Header />
      {DEMO && (
        <aside className="demo-line" aria-label="About this demo">
          <p className="wrap">
            Demo with sample scores and reviews. Guest accounts are deleted every night.
          </p>
        </aside>
      )}
      <main id="main-content" tabIndex={-1} ref={main}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default Layout;
