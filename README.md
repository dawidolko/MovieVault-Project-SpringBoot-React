<p align="center">
  <a href="https://movievault.dawidolko.pl/"><img src="docs/readme/share-banner.jpg" alt="MovieVault: A Trip to the Moon with one score from the critics and one from the viewers, above a band with the name and movievault.dawidolko.pl" width="100%"></a>
</p>

# MovieVault

> **Full-Stack Movie Review Platform** - Browse, rate and review movies with a complete admin analytics suite

**MovieVault** is a full-stack movie review platform inspired by IMDb and Filmweb. Users can browse a catalogue of movies, write and rate reviews, curate a personal watchlist, and explore detailed platform statistics. Critics and ordinary users have separate average scores, so the two can be compared.

The project demonstrates a production-shaped **Spring Boot 3** REST API secured with JWT, a **React 18 + TypeScript** single-page frontend, and a **MariaDB** persistence layer, with the whole stack containerized and orchestrated with Docker Compose behind an Nginx reverse proxy.

![Java](https://img.shields.io/badge/Java-21-007396?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![MariaDB](https://img.shields.io/badge/MariaDB-11-003545?logo=mariadb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

**[Live demo](https://movievault.dawidolko.pl)** · [Video of version 1](https://youtu.be/ooIoa_PGRzk) · [Screenshots](#screenshots) · [Getting started](#getting-started)

## Features

- **Two Scores**: Critics and viewers have separate averages for every movie, shown side by side with the spread of both
- **Movie Catalogue**: Search by title, director or actor, filter by genre, decade and length, sort by either score, the gap between them, the date, the length or the title. Every choice stays in the address
- **Movie Pages**: Poster and still, facts, cast, critics beside viewers, and similar movies
- **People**: What somebody directed and which parts they played
- **JWT Authentication**: User registration and login secured with Spring Security and JSON Web Tokens
- **Reviews & Ratings**: Write reviews and rate movies on a 1-10 scale
- **Review Likes**: Like and unlike reviews written by other users
- **Personal Watchlist**: One click on any movie, with the time the whole list takes
- **User Profiles**: Editable profile with avatar upload (PNG, JPEG or WebP up to 2 MB)
- **Safe Sessions**: A new password ends the other sessions, a changed role counts at once, and requests are limited per address
- **Dark / Light Theme**: Follows the device until one is chosen
- **Admin Analytics**: Dashboard with ApexCharts-powered charts and platform statistics
- **Admin User Management**: Change user roles and delete accounts

## Screenshots

| First page | Catalogue |
|---|---|
| [<img src="docs/screenshots/home.webp" alt="First page: the headline Every movie gets two scores beside a large still from A Trip to the Moon with its two scores"/>](docs/screenshots/home.webp) | [<img src="docs/screenshots/movies.webp" alt="Catalogue with search, filters by genre, decade and length, and a grid of film posters with two scores each"/>](docs/screenshots/movies.webp) |

| A movie | Watchlist, dark theme |
|---|---|
| [<img src="docs/screenshots/movie.webp" alt="Page of Metropolis: poster and still side by side, facts, and the spread of the scores of critics and viewers"/>](docs/screenshots/movie.webp) | [<img src="docs/screenshots/watchlist.webp" alt="Watchlist in the dark theme with three movies, their lengths and scores"/>](docs/screenshots/watchlist.webp) |

| Statistics | Phone |
|---|---|
| [<img src="docs/screenshots/admin-dashboard.webp" alt="Statistics with totals, scores given each month, movies by genre and the most active reviewers"/>](docs/screenshots/admin-dashboard.webp) | [<img src="docs/screenshots/phone.webp" alt="First page, catalogue and the page of a movie on a phone"/>](docs/screenshots/phone.webp) |

> Taken from the public demo: 34 movies that are out of copyright, with made-up reviewers. Every picture is named in [CREDITS.md](CREDITS.md).

## Architecture

### Application Layer

![Application Layer](docs/diagrams/app-layer.svg)

### Application Architecture

![Application Architecture](docs/diagrams/architecture.svg)

## Modules / Services

| Service | Description | Stack |
|---|---|---|
| `movievault-frontend` | React SPA served by Nginx, also reverse-proxies API traffic | React 18, TypeScript, Vite, Nginx |
| `movievault-backend` | REST API, authentication, business logic and database seeding | Java 21, Spring Boot 3.4, Spring Security, JPA |
| `movievault-db` | Relational data store with a health-checked startup gate | MariaDB 11 |

## Demo

The application runs at [movievault.dawidolko.pl](https://movievault.dawidolko.pl): one button makes a guest account, and the data is reset every night. The video shows version 1, before the new look.

[![Watch the demo on YouTube](https://img.youtube.com/vi/ooIoa_PGRzk/hqdefault.jpg)](https://youtu.be/ooIoa_PGRzk)

## Technology Stack

### Frontend

- **React 18** with **TypeScript**: component-based SPA
- **Vite 5**: dev server and production bundler
- **Own stylesheet** (`src/styles`) with [Sofia Sans](https://github.com/lettersoup/Sofia-Sans), light and dark through CSS `light-dark()`
- **ApexCharts** (`react-apexcharts`): admin analytics charts
- **React Router 7**: client-side routing
- **Axios**: HTTP client for the REST API

### Backend

- **Java 21** with **Spring Boot 3.4**
- **Spring Security** + **JJWT**: stateless JWT authentication
- **Spring Data JPA** / **Hibernate**: persistence layer
- **Spring Boot Actuator**: health and runtime endpoints
- **Spring Boot Mail**: outgoing mail support
- **Lombok**: boilerplate reduction
- **MySQL Connector/J**: MariaDB driver

### Infrastructure

- **MariaDB 11**: relational database with a Docker healthcheck
- **Docker** & **Docker Compose**: multi-service orchestration
- **Nginx**: static file serving and API reverse proxy
- **Multi-stage Docker builds**: slim runtime images for both services

## Getting Started

### Prerequisites

- **Docker Desktop** (Docker Engine + Docker Compose)
- For local development without Docker: **JDK 21**, **Maven**, **Node.js 18+**, and a running **MariaDB/MySQL** instance

### 1. Clone the Repository

```bash
git clone https://github.com/dawidolko/MovieVault-Project-SpringBoot-React.git
cd MovieVault-Project-SpringBoot-React
```

### 2. Install Dependencies

Docker handles all dependencies automatically. For a local (non-Docker) setup:

```bash
# Backend
cd backend
./mvnw clean install

# Frontend
cd ../frontend
npm install
```

### 3. Run

The recommended path is Docker Compose: it starts the database, backend and frontend together:

```bash
docker compose up --build -d
```

The app is then available at **http://localhost** (the backend API is exposed on **http://localhost:8080**, the database on port **3307**).

Running locally without Docker:

```bash
# Terminal 1: Backend (http://localhost:8080)
cd backend
./mvnw spring-boot:run

# Terminal 2: Frontend (http://localhost:5173)
cd frontend
npm run dev
```

Useful frontend scripts: `npm run build`, `npm run lint`, `npm run preview`, `npm run format`, `npm test`.

### Demo Accounts

The backend seeds made-up accounts on first startup (`APP_DB_SEED=true`). Their passwords are public, so use them only on your own computer:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@movievault.com | admin123 |
| Critic | clara@movievault.com | critic123 |
| Critic | oliver@movievault.com | critic123 |
| User | jan@movievault.com | user123 |
| User | anna@movievault.com | user123 |

### Settings

The backend reads them from the environment. None is needed for a local run.

| Variable | What it does |
|----------|--------------|
| `JWT_SECRET` | Signs the sessions, at least 32 characters. Without it every start makes a new one and signs everybody out |
| `APP_URL` | The public address of the pages, `http://localhost` by default |
| `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM` | The mail server for password reset messages |

### Tests

```bash
cd backend
./mvnw test
```

They use a database in memory, so nothing has to run. `npm run lint` and `npm run build` in `frontend/` check the pages.

### Public Demo

`deploy/` puts the application on a server as one container with guests instead of accounts, a database in memory and a reset every night. See [deploy/README.md](deploy/README.md).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/register` | Register |
| GET | `/api/movies` | List movies: `search`, `genre`, `decade`, `length` (`short`, `medium`, `long`), `sort`, `page`, `size` (at most 48) |
| GET | `/api/movies/filters` | The genres, decades and lengths that hold a movie, with their numbers |
| GET | `/api/movies/{id}` | Movie details |
| GET | `/api/movies/{id}/scores` | How many critics and viewers gave each score |
| GET | `/api/movies/{id}/similar` | Up to six similar movies |
| GET | `/api/persons/{id}` | A person, their movies and their parts |
| GET | `/api/movies/featured` | Featured movies |
| GET | `/api/reviews/movie/{id}` | Reviews for a movie |
| POST | `/api/reviews` | Create review |
| GET | `/api/watchlist` | User's watchlist |
| POST | `/api/watchlist` | Add to watchlist |
| GET | `/api/admin/analytics/*` | Admin analytics |
| GET | `/api/admin/users` | Admin user list |

## Project Structure

```
MovieVault-Project-SpringBoot-React/
├── 📁 backend/                       # Spring Boot REST API
│   ├── src/main/java/com/movievault/
│   │   ├── config/                   # Application configuration
│   │   ├── controller/               # REST endpoints
│   │   ├── demo/                     # What the public demo changes
│   │   ├── dto/                      # Request/response payloads
│   │   ├── model/                    # JPA entities
│   │   ├── repository/               # Spring Data repositories
│   │   ├── security/                 # JWT filters and auth setup
│   │   ├── seed/                     # Database seeders (demo data)
│   │   └── service/                  # Business logic
│   ├── src/main/resources/           # Config, avatars, static assets
│   └── pom.xml                       # Maven build definition
├── 📁 frontend/                      # React + TypeScript SPA
│   └── src/
│       ├── components/               # Reusable UI components
│       ├── contexts/                 # React context providers
│       ├── hooks/                    # Custom React hooks
│       ├── services/                 # API client layer
│       ├── styles/                   # Base, shared parts, single pages
│       ├── utils/                    # Helpers
│       └── views/                    # One file per page, administration in Admin/
├── 📁 deploy/                        # The public demo: image, compose file, release script
├── 📁 docs/diagrams/                 # Architecture diagrams (SVG)
├── 📁 .tools/docker/                 # Docker build assets
├── 🐳 docker-compose.yml             # Service orchestration
└── 📖 README.md                      # Project documentation
```

## Accessibility

An accessibility panel in the corner of every page changes text size, contrast, font and motion, and remembers the choice on the device. It sits on top of the markup and does not replace accessible markup.

## Support

If MovieVault was useful to you, you can support further work through [GitHub Sponsors](https://github.com/sponsors/dawidolko) or [Buy Coffee](https://buycoffee.to/dawidolko).

## License

[MIT](LICENSE) © [Dawid Olko](https://dawidolko.pl). The MIT licence covers the project's code only. The pictures of the public demo come from Wikimedia Commons; the posters and photos that the local sample data links from TMDB belong to their owners, see [CREDITS.md](CREDITS.md).

This product uses the TMDB API but is not endorsed or certified by TMDB.

## Author

**Dawid Olko**, Fullstack / AI Developer

[Website](https://dawidolko.pl) · [Portfolio](https://olkodawid.dawidolko.pl) · [CV](https://cv.dawidolko.pl) · [LinkedIn](https://www.linkedin.com/in/dawidolko/) · [GitHub](https://github.com/dawidolko)
