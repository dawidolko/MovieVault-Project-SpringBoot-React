/*
 * MoviesView: the catalogue. Search, genre, decade, length, order and page all live in the address, so a view can be
 * sent to somebody, and the back button undoes one filter at a time. Only filters that hold a movie are offered.
 * inAddress: The field answers at once, the address and the API follow when the typing stops.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import FilmCard, { FilmCardsLoading } from "../components/FilmCard";
import Icon from "../components/Icon";
import Message, { Failed } from "../components/Message";
import { Key } from "../components/Scores";
import { useLoad } from "../hooks/useLoad";
import { usePage } from "../hooks/usePage";
import type { Filters, Movie, Page } from "../types";
import { count, LENGTHS } from "../utils/film";
import { genreLabel } from "../utils/genreUtils";

const SIZE = 24;
const ORDERS: Record<string, string> = {
  "averageUserRating,desc": "Viewers' favourites",
  "averageCriticRating,desc": "Critics' favourites",
  "gap,desc": "Furthest apart",
  "releaseDate,asc": "Oldest first",
  "releaseDate,desc": "Newest first",
  "duration,asc": "Shortest first",
  "title,asc": "Title, A to Z",
};
const FIRST_ORDER = "averageUserRating,desc";
const FILTERS = ["search", "genre", "decade", "length"] as const;

const MoviesView = () => {
  const [params, setParams] = useSearchParams();
  const value = (name: string) => params.get(name) ?? "";
  const order = value("sort") in ORDERS ? value("sort") : FIRST_ORDER;
  const page = Math.max(1, Number.parseInt(value("page"), 10) || 1);
  const top = useRef<HTMLDivElement>(null);

  const query: Record<string, string | number> = { sort: order, size: SIZE, page: page - 1 };
  for (const name of FILTERS) if (value(name)) query[name] = value(name);

  const { data, failure, loading, reload } = useLoad<Page<Movie>>("/movies", query);
  const { data: filters } = useLoad<Filters>("/movies/filters");

  usePage(
    value("decade")
      ? `Movies of the ${value("decade")}s`
      : value("genre")
        ? `${genreLabel(value("genre").toUpperCase())} movies`
        : "All movies",
    "Search the movies by title, director or actor, filter them by genre, decade and length, and sort them by the scores of critics or viewers.",
  );

  const change = useCallback(
    (name: string, next: string, replace = false) => {
      setParams(
        (now) => {
          const changed = new URLSearchParams(now);
          if (next) changed.set(name, next);
          else changed.delete(name);
          if (name !== "page") changed.delete("page");
          return changed;
        },
        { replace },
      );
    },
    [setParams],
  );

  const inAddress = value("search");
  const [words, setWords] = useState(inAddress);
  useEffect(() => setWords(inAddress), [inAddress]);
  useEffect(() => {
    if (words.trim() === inAddress) return;
    const timer = setTimeout(() => change("search", words.trim(), true), 300);
    return () => clearTimeout(timer);
  }, [words, inAddress, change]);

  const turn = (to: number) => {
    change("page", to > 1 ? String(to) : "");
    top.current?.scrollIntoView({ block: "start" });
  };

  const labels: Record<string, string> = {
    search: `"${inAddress}"`,
    genre: genreLabel(value("genre").toUpperCase()),
    decade: `${value("decade")}s`,
    length: LENGTHS[value("length").toUpperCase()] ?? value("length"),
  };
  const active = FILTERS.filter((name) => value(name));

  return (
    <div className="wrap page">
      <div className="page-head">
        <h1>Movies</h1>
        <Key />
      </div>

      <div className="filters" role="search" aria-label="Movies" ref={top}>
        <div className="filter-search">
          <label htmlFor="search">Search</label>
          <div>
            <Icon name="search" size={18} />
            <input
              id="search"
              type="search"
              maxLength={100}
              placeholder="Title, director or actor"
              value={words}
              onChange={(event) => setWords(event.target.value)}
            />
          </div>
        </div>
        <div className="field">
          <label htmlFor="genre">Genre</label>
          <select
            id="genre"
            value={value("genre")}
            onChange={(event) => change("genre", event.target.value)}
          >
            <option value="">Any genre</option>
            {Object.entries(filters?.genres ?? {}).map(([genre, number]) => (
              <option key={genre} value={genre.toLowerCase()}>
                {genreLabel(genre)} ({number})
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="decade">Decade</label>
          <select
            id="decade"
            value={value("decade")}
            onChange={(event) => change("decade", event.target.value)}
          >
            <option value="">Any decade</option>
            {Object.entries(filters?.decades ?? {}).map(([decade, number]) => (
              <option key={decade} value={decade}>
                {decade}s ({number})
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="length">Length</label>
          <select
            id="length"
            value={value("length")}
            onChange={(event) => change("length", event.target.value)}
          >
            <option value="">Any length</option>
            {Object.entries(filters?.lengths ?? {})
              .filter(([, number]) => number > 0)
              .map(([length, number]) => (
                <option key={length} value={length.toLowerCase()}>
                  {LENGTHS[length]} ({number})
                </option>
              ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="sort">Order</label>
          <select
            id="sort"
            value={order}
            onChange={(event) =>
              change("sort", event.target.value === FIRST_ORDER ? "" : event.target.value)
            }
          >
            {Object.entries(ORDERS).map(([name, label]) => (
              <option key={name} value={name}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="found">
        <p role="status">
          {data
            ? `${count(data.totalElements, "movie")} found`
            : loading
              ? "Looking for movies"
              : ""}
        </p>
        {active.length > 0 && (
          <ul>
            {active.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  className="chip"
                  onClick={() => change(name, "")}
                  aria-label={`Remove the filter ${labels[name]}`}
                >
                  {labels[name]} <Icon name="x" size={16} />
                </button>
              </li>
            ))}
            {active.length > 1 && (
              <li>
                <button type="button" className="link-button" onClick={() => setParams({})}>
                  Remove all
                </button>
              </li>
            )}
          </ul>
        )}
      </div>

      {failure ? (
        <Failed what="The movies" retry={reload} />
      ) : !data ? (
        <FilmCardsLoading number={12} />
      ) : data.content.length === 0 ? (
        <Message title="No movie fits">
          <p>
            {active.length > 1
              ? "Try it with one filter less."
              : "Check the spelling, or look for a director or an actor."}
          </p>
          <button type="button" className="button" onClick={() => setParams({})}>
            Show all movies
          </button>
        </Message>
      ) : (
        <>
          <ul className="film-grid" aria-busy={loading}>
            {data.content.map((movie, index) => (
              <FilmCard key={movie.id} movie={movie} eager={index < 6} />
            ))}
          </ul>
          {data.totalPages > 1 && (
            <nav className="pages" aria-label="Pages of the catalogue">
              <button
                type="button"
                className="button button-quiet"
                disabled={page <= 1}
                onClick={() => turn(page - 1)}
              >
                <Icon name="chevron-left" /> Back
              </button>
              <span>
                Page {page} of {data.totalPages}
              </span>
              <button
                type="button"
                className="button button-quiet"
                disabled={page >= data.totalPages}
                onClick={() => turn(page + 1)}
              >
                Next <Icon name="chevron-right" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
};

export default MoviesView;
