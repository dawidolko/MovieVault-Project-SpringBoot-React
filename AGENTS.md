# AGENTS.md

Guide for agents working on MovieVault. Add a section per area as conventions
emerge — do not pad sections with content that is not established yet.

## What this project is

A movie review platform: Spring Boot 3 on Java 21 with Spring Security and JWT,
a React 18 + TypeScript frontend, MariaDB for persistence, served behind Nginx
and orchestrated with Docker Compose.

Read [README.md](README.md) first — it documents the architecture and the
commands used day to day.

## Language

**UI copy and code comments are English.** Labels, buttons, validation messages,
page titles, empty states and error text are all English. User-supplied data is
rendered exactly as entered and never normalised.

## Comments

Comments explain **why**, not what. The code already says what it does.

- Use multi-line block comments for anything that needs explaining; avoid
  trailing one-line comments tacked onto the end of a statement.
- A comment that restates the code is deleted rather than reworded.
- Document the constraint, the trade-off or the failure mode that made the code
  look the way it does — that is the part a reader cannot recover from the code.

## Accessibility

Non-negotiable, and cheap if you keep to the existing components:

- Never remove the global `:focus-visible` outline.
- Decorative icons are `aria-hidden="true"`; a meaningful icon gets a
  visually-hidden text equivalent.
- One `<h1>` per page and no skipped heading levels.
- Every page has `<header>`, `<nav>`, `<main id="main-content">` and `<footer>`,
  with a skip link as the first focusable element.
- Every form control has an associated label; errors use `role="alert"`.
- Honour `prefers-reduced-motion`.

## Docker

The container stack is the supported way to run this project end to end. Keep
`README.md` and the compose file in step: if you add a service, an environment
variable or a port, document it in the same commit.

## Reviews

Critic and user reviews are weighted differently when a film's score is
computed. Keep that distinction in the service layer rather than the controller,
and cover any change to the weighting with a test — the score is the thing
readers actually trust.

## Before finishing

- [ ] The stack boots: `docker compose up --build`.
- [ ] Seeding produces a usable database.
- [ ] No secrets committed.
- [ ] Copy is English.

<!-- standard:start -->
## Shared rules

The same in every repository of the owner. Their source is `standard/` in [dawidolko/dawidolko](https://github.com/dawidolko/dawidolko/tree/main/standard).

- Code, file names, commits and docs are in English. Visible texts live in the language files, with the same keys in every language, where the project has them.
- A source file opens with one block comment that says what it is for. No other comments unless the reason cannot be read from the code, and then as a block.
- Never invent a number, a review, a client or a source. An unknown value stays empty.
- Never commit a secret. Keys come from the environment.
- A change that a user can see updates `README.md`, `CHANGELOG.md` and the docs in the same commit.
- Interface: WCAG 2.2 AA, no sideways scroll at 320 px, reduced motion respected. Look at real pictures before calling it done (skill `ui-review`).
- Commits are short, in the imperative, and carry no trailers of tools.
- Skills for this repository: `release`, `repo-standard`, `ui-review`.
<!-- standard:end -->
