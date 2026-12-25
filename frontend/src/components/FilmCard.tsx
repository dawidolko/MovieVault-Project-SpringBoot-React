/*
 * FilmCard: one movie in a grid of posters: the poster, the title, the year with the length and the two scores. The
 * bookmark beside the scores puts it on the watchlist at once, with a guest account when there is none yet.
 */
import { Link } from "react-router";
import { useWatchlist } from "../contexts/watchlist";
import type { Movie } from "../types";
import { hours, yearOf } from "../utils/film";
import Icon from "./Icon";
import { Poster } from "./Picture";
import { TwoScores } from "./Scores";

export const Bookmark = ({ movie }: { movie: Pick<Movie, "id" | "title"> }) => {
  const { has, toggle } = useWatchlist();
  const kept = has(movie.id);
  return (
    <button
      type="button"
      className="bookmark"
      aria-pressed={kept}
      aria-label={`${movie.title} on the watchlist`}
      title={kept ? "Take off the watchlist" : "Add to the watchlist"}
      onClick={() => toggle(movie)}
    >
      <Icon name="bookmark" filled={kept} />
    </button>
  );
};

const FilmCard = ({
  movie,
  eager = false,
  heading: Heading = "h2",
}: {
  movie: Movie;
  eager?: boolean;
  heading?: "h2" | "h3";
}) => (
  <li className="film-card">
    <div className="film-card-picture">
      <Poster movie={movie} silent eager={eager} sizes="(max-width: 600px) 46vw, 220px" />
    </div>
    <Heading>
      <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
    </Heading>
    <p className="film-card-facts">
      {yearOf(movie)}
      {movie.duration ? `, ${hours(movie.duration)}` : ""}
    </p>
    <div className="film-card-foot">
      <TwoScores movie={movie} />
      <Bookmark movie={movie} />
    </div>
  </li>
);

export const FilmCardsLoading = ({ number }: { number: number }) => (
  <ul className="film-grid" aria-hidden="true">
    {Array.from({ length: number }, (_, index) => (
      <li key={index} className="film-card">
        <div className="skeleton skeleton-poster" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line skeleton-short" />
      </li>
    ))}
  </ul>
);

export default FilmCard;
