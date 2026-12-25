# The public demo

`movievault.dawidolko.pl` runs from this folder: one container of at most 384 MB with nginx, the built React pages and the Spring Boot API. The database is H2 in the memory of the API (Spring profile `demo`), so there is no database server, no volume, no password and nothing to back up. The API starts again every night at 02:00 UTC, which is the reset; it also makes a new signing key, so every session ends with it.

| File | What it is |
| --- | --- |
| `Dockerfile`, `Dockerfile.dockerignore` | The image, built on the server |
| `nginx.conf`, `nginx-headers.conf`, `start.sh` | What runs in the container |
| `compose.yaml`, `.env.example` | Project `demo-movievault`, no published port, the network of the shared nginx |
| `release.sh` | Builds a commit, starts it, checks two pages and goes back when they do not answer |
| `movievault.dawidolko.pl.conf` | The server block for the shared nginx |

Java needs more memory than the other demos. With the options in `start.sh` it took about 270 MB under 2200 requests on a Mac; the limit leaves some room for nginx and for Linux.

## First start

On the server, in a clone of this repository:

```bash
sudo deploy/release.sh main
```

There is no secret to make first. Then point the DNS name at the server, add it to the certificate, copy `movievault.dawidolko.pl.conf` to the sites of the shared nginx, test the configuration and reload it. The proxy has to send `X-Forwarded-For` and `X-Forwarded-Proto`.

```bash
curl -sI https://movievault.dawidolko.pl/ | grep -iE '^HTTP|x-robots-tag|content-security-policy'
curl -s 'https://movievault.dawidolko.pl/api/movies/1' | head -c 200
```

## A new version

```bash
sudo git fetch origin
sudo deploy/release.sh origin/main
```

## What the demo does differently

The profile `demo` (`backend/src/main/resources/application-demo.properties`, package `com.movievault.demo`), and pages built with `VITE_DEMO=true`:

- One button makes a guest with three movies on the watchlist, at most 20 a day from one address. Registration, signing in with a password, the profile, the avatar and every change of the catalogue are refused by the server, whatever the pages show.
- Only its author sees the review of a guest, and it does not change the scores.
- There is no administrator. Guests may read the statistics, but not the list of accounts.
- The posters of current movies belong to the studios, so the demo has a collection of its own: 34 movies out of copyright (`backend/src/main/resources/demo/films.json`) with pictures from Wikimedia Commons (`frontend/public/films/`), each named in [CREDITS.md](../CREDITS.md). Their reviewers and scores are made up, and the pages say so.
- The first bookmark or review makes the guest account by itself.
- Search engines are kept out until `DEMO_INDEX=true` in `deploy/.env`.
