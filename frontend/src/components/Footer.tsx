/* Footer: where the application, its facts and its pictures come from. TMDB asks for its notice wherever its pictures are shown. */
import { DEMO } from "../demo";
import Icon from "./Icon";

const REPOSITORY = "https://github.com/dawidolko/MovieVault-Project-SpringBoot-React";

const Footer = () => (
  <footer className="footer">
    <div className="wrap footer-row">
      <p>
        {DEMO ? (
          <>
            The movies are out of copyright in the United States. Facts come from Wikipedia, posters
            and stills from Wikimedia Commons, each named in the{" "}
            <a href={`${REPOSITORY}/blob/main/CREDITS.md`}>list of credits</a>. The reviewers, their
            scores and their reviews are made up.
          </>
        ) : (
          "This product uses the TMDB API but is not endorsed or certified by TMDB."
        )}
      </p>
      <ul>
        <li>
          <a href={REPOSITORY}>
            <Icon name="brand-github" size={18} /> Source code
          </a>
        </li>
        <li>
          <a href="https://github.com/sponsors/dawidolko">Support on GitHub Sponsors</a>
        </li>
        <li>
          <a href="https://buycoffee.to/dawidolko">Buy the author a coffee</a>
        </li>
        <li>
          By <a href="https://dawidolko.pl">Dawid Olko</a>
        </li>
      </ul>
    </div>
  </footer>
);

export default Footer;
