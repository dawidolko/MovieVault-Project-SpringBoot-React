# Changelog

What changed for the people who use the project. Versions follow [SemVer](https://semver.org).

## 2.0.0 (2026-12-26)

New pages around the two scores of every movie, stricter accounts, and a public demo.

### Added
- New pages around the two scores of a movie: critics and viewers side by side, the spread of both, and a list of the movies they disagree on most.
- The catalogue finds movies by director and actor too, filters by decade and length, and keeps every choice in the address.
- Pages for directors and actors, similar movies under each movie, and the time a whole watchlist takes.
- The demo shows 34 movies out of copyright with real posters and stills, named in `CREDITS.md`.
- In the demo the first bookmark or review makes the guest account, without a stop at a sign-in page.
- Public demo in one container (`deploy/`): a guest account at one click, a database in memory, reset every night.
- A plain cover with the title for a movie without a poster.
- A search reads at most six words and 100 characters, and no query may run longer than five seconds.
- Limits per address: 240 requests and 10 sign-in attempts a minute.
- Tests for the accounts, the reviews, the limits and the demo.
- Shared links show a picture of the application above a band with the logo, the name and the address.

### Changed
- Own design in place of the Tabler template, with a light and a dark theme that follow the device until one is chosen.
- Only an administrator changes movies and people. Before, every signed-in user could add, edit and delete them.
- A password has at least 8 characters. A new password or address ends every other session and voids a reset link sent before. A role that is taken away counts at once.
- A session belongs to the account, not to its address, so an address somebody gave up opens nothing for them.
- The signing key and the mail account come from the environment (`JWT_SECRET`, `MAIL_*`).
- The critics in the sample data are made-up people, and the summaries of the movies are written for this project.
- The footer stands under the content instead of covering the end of the page.
- The statistics page loads its charts only when it is opened.
- On a phone the movies stand in two columns, and the menu closes after a choice.

### Fixed
- After signing in the name, the role and "My Reviews" stayed empty until the page was loaded again.
- A user could change the picture of another account, and any file could be uploaded as a picture.
- The public profile of a user showed the email address.
- A review could have a rating outside 1 to 10 or no text, and a review with likes, a movie and an account with reviews could not be deleted.
- An expired session left the pages with errors instead of opening the sign-in page.
- The address of a movie that does not exist shows "Movie not found" without an error, and the logo is no longer a white square in the dark theme.
- Fields, buttons and pages have names for a screen reader, and the colours have enough contrast.

**Live demo:** https://movievault.dawidolko.pl

**Full changelog:** https://github.com/dawidolko/MovieVault-Project-SpringBoot-React/compare/ver1.1...v2.0.0

## 1.1 (2026-12-07)

MovieVault moves to Spring Boot 3.4.13, gets the shared accessibility panel and a README with architecture diagrams.

### Highlights
- Spring Boot bumped to 3.4.13 and the frontend lockfile refreshed.
- Shared accessibility panel.
- Person page layout improved.
- README with architecture diagrams, screenshots and a demo.

### Added
- Shared accessibility panel.
- TMDB attribution notice in the footer and README.
- Architecture diagrams and screenshots from the Docker stack.

### Changed
- Person page: title inside the main content and better photo display.
- README unified, with a demo; code comments in English.

### Fixed
- Spring Boot bumped to 3.4.13 and frontend lockfile refreshed.

**Live demo:** https://youtu.be/ooIoa_PGRzk (video)

**Full changelog:** https://github.com/dawidolko/MovieVault-Project-SpringBoot-React/compare/ver1.0...ver1.1

## 1.0 (2026-02-25)

First release of MovieVault, an app for browsing movies and TV shows and keeping a watchlist, built with Spring Boot and React.

### Highlights
- Movie and person detail pages.
- Movie list.
- Personal watchlist.

### Added
- Movie and person detail pages, movie list and user watchlist.
- GitHub Sponsors link.

**Live demo:** https://youtu.be/ooIoa_PGRzk (video)

**Full changelog:** https://github.com/dawidolko/MovieVault-Project-SpringBoot-React/commits/ver1.0
