/*
 * WatchlistView: the movies kept for later, with the time they take together. Without an account, or with an empty
 * list, the page offers movies that can be added with one click.
 */
import { useState } from "react";
import { Link } from "react-router";
import FilmCard, { FilmCardsLoading } from "../components/FilmCard";
import Icon from "../components/Icon";
import { Failed } from "../components/Message";
import { Poster } from "../components/Picture";
import { Key, TwoScores } from "../components/Scores";
import { useAuth } from "../contexts/auth";
import { useWatchlist } from "../contexts/watchlist";
import { DEMO } from "../demo";
import { useLoad } from "../hooks/useLoad";
import { usePage } from "../hooks/usePage";
import type { Movie, Page } from "../types";
import { count, directorsOf, hours, yearOf } from "../utils/film";

const ORDERS = {
  added: "Last added first",
  short: "Shortest first",
  viewers: "Viewers' favourites",
  critics: "Critics' favourites",
};

const Suggestions = ({ signedIn }: { signedIn: boolean }) => {
  const { data } = useLoad<Page<Movie>>("/movies", { sort: "averageUserRating,desc", size: 6 });
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Nothing to watch yet</h1>
          <p className="lead">
            {signedIn || !DEMO
              ? "Press the bookmark on a movie and it waits for you here."
              : "Press the bookmark on a movie and it waits for you here. The first one makes a guest account with a few movies already on the list, no sign-up needed."}
          </p>
        </div>
      </div>
      <h2>Viewers liked these best</h2>
      {data ? (
        <ul className="film-grid film-row">
          {data.content.map((movie) => (
            <FilmCard key={movie.id} movie={movie} heading="h3" />
          ))}
        </ul>
      ) : (
        <FilmCardsLoading number={6} />
      )}
    </>
  );
};

const WatchlistView = () => {
  usePage("Watchlist", "The movies you want to see, with the time they take together.");
  const { state } = useAuth();
  const { items, loading, failed, toggle, reload } = useWatchlist();
  const [order, setOrder] = useState<keyof typeof ORDERS>("added");

  if (failed)
    return (
      <div className="wrap page">
        <Failed what="The watchlist" retry={reload} />
      </div>
    );
  if (state.loggedIn && loading)
    return (
      <div className="wrap page">
        <FilmCardsLoading number={6} />
      </div>
    );
  if (items.length === 0)
    return (
      <div className="wrap page">
        <Suggestions signedIn={state.loggedIn} />
      </div>
    );

  const sorted = [...items].sort((one, other) => {
    if (order === "short") return (one.movie.duration ?? 0) - (other.movie.duration ?? 0);
    if (order === "viewers") return other.movie.averageUserRating - one.movie.averageUserRating;
    if (order === "critics") return other.movie.averageCriticRating - one.movie.averageCriticRating;
    return 0;
  });
  const minutes = items.reduce((sum, item) => sum + (item.movie.duration ?? 0), 0);

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <h1>Watchlist</h1>
          <p className="lead">
            {count(items.length, "movie")}, {hours(minutes)} in all
          </p>
        </div>
        <div className="field">
          <label htmlFor="order">Order</label>
          <select
            id="order"
            value={order}
            onChange={(event) => setOrder(event.target.value as keyof typeof ORDERS)}
          >
            {Object.entries(ORDERS).map(([name, label]) => (
              <option key={name} value={name}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Key />
      <ul className="rows">
        {sorted.map(({ movie }) => (
          <li key={movie.id}>
            <Poster movie={movie} silent sizes="80px" />
            <div>
              <h2>
                <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
              </h2>
              <p>
                {directorsOf(movie) && `${directorsOf(movie)}, `}
                {yearOf(movie)}
              </p>
            </div>
            <span className="rows-length">{movie.duration ? hours(movie.duration) : ""}</span>
            <TwoScores movie={movie} />
            <button
              type="button"
              className="icon-button"
              aria-label={`Take ${movie.title} off the watchlist`}
              onClick={() => toggle(movie)}
            >
              <Icon name="trash" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default WatchlistView;
