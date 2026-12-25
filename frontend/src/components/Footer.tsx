import { DEMO } from "../demo";

/* TMDB asks for its notice wherever its pictures are shown. The demo shows none of them. */
const Footer = () => (
  <footer className="footer p-3 border-top bg-body-surface">
    <div className="container-xl">
      <div className="row text-center align-items-center flex-row-reverse">
        <div className="col-lg-auto ms-lg-auto">
          <ul className="list-inline list-inline-dots mb-0">
            <li className="list-inline-item">
              <a
                href="https://github.com/dawidolko/MovieVault-Project-SpringBoot-React"
                target="_blank"
                rel="noopener noreferrer"
                className="link-secondary"
              >
                <i className="ti ti-brand-github text-primary fs-2 me-1" aria-hidden="true" /> GitHub
              </a>
            </li>
            <li className="list-inline-item">
              <a href="https://buycoffee.to/dawidolko" target="_blank" rel="noopener noreferrer" className="link-secondary">
                Support the author
              </a>
            </li>
          </ul>
        </div>
        <div className="col-12 col-lg-auto mt-3 mt-lg-0">
          <ul className="list-inline list-inline-dots mb-0">
            <li className="list-inline-item">&copy; 2025 MovieVault by Dawid Olko. All rights reserved.</li>
            <li className="list-inline-item">
              {DEMO
                ? "The reviewers and their reviews are made up. The covers are drawn by the application."
                : "This product uses the TMDB API but is not endorsed or certified by TMDB."}
            </li>
          </ul>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
