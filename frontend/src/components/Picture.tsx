/*
 * Picture: the poster of a movie and the still from it. The pictures of the demo (public/films) come in two sizes; the
 * addresses of an ordinary installation lead to one. A movie without a poster gets a plain cover with its title.
 * silent: Beside the title of the movie the poster says nothing new, so it is silent for a screen reader.
 */
import type { Movie } from "../types";
import { yearOf } from "../utils/film";

const small = (url: string): string | undefined =>
  url.startsWith("/films/") ? url.replace(".webp", "-small.webp") : undefined;

type PosterProps = {
  movie: Pick<Movie, "title" | "posterUrl" | "releaseDate">;
  sizes: string;
  silent?: boolean;
  eager?: boolean;
  className?: string;
};

export const Poster = ({
  movie,
  sizes,
  silent = false,
  eager = false,
  className = "",
}: PosterProps) => {
  if (!movie.posterUrl) {
    return (
      <div className={`poster cover ${className}`} aria-hidden="true">
        <span>{movie.title}</span>
        <span>{yearOf(movie)}</span>
      </div>
    );
  }
  const less = small(movie.posterUrl);
  return (
    <img
      className={`poster ${className}`}
      src={less ?? movie.posterUrl}
      srcSet={less && `${less} 300w, ${movie.posterUrl} 640w`}
      sizes={sizes}
      alt={silent ? "" : `Cover of ${movie.title}`}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
    />
  );
};

type StillProps = {
  movie: Pick<Movie, "title" | "posterUrl" | "stillUrl">;
  sizes: string;
  silent?: boolean;
  eager?: boolean;
  className?: string;
};

export const Still = ({
  movie,
  sizes,
  silent = false,
  eager = false,
  className = "",
}: StillProps) => {
  const url = movie.stillUrl ?? movie.posterUrl;
  if (!url) return <div className={`still ${className}`} aria-hidden="true" />;
  const less = small(url);
  return (
    <img
      className={`still ${className}`}
      src={url}
      srcSet={less && `${less} 800w, ${url} 1600w`}
      sizes={sizes}
      alt={silent ? "" : `Picture from ${movie.title}`}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      {...(eager ? { fetchpriority: "high" } : {})}
    />
  );
};
