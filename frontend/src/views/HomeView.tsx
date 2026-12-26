/*
 * HomeView: the first page. It opens with the movies on which critics and viewers are furthest apart, with a picture
 * from the movie, and leads on by decade, by the time somebody has and by the favourites of either side.
 * Decade: Each decade shows a picture from one of its movies, the one critics liked best, but not the one
 * that opens the page.
 */
import { useState } from "react";
import { Link } from "react-router";
import FilmCard, { FilmCardsLoading } from "../components/FilmCard";
import Message, { Failed } from "../components/Message";
import { Still } from "../components/Picture";
import { inWords, Key, Mark, Ruler, TwoScores } from "../components/Scores";
import { DEMO } from "../demo";
import { useLoad } from "../hooks/useLoad";
import { usePage } from "../hooks/usePage";
import type { Filters, Movie, Page } from "../types";
import { count, directorsOf, LENGTHS, score, yearOf } from "../utils/film";

const APART = { sort: "gap,desc", size: 5 };
const VIEWERS = { sort: "averageUserRating,desc", size: 6 };
const CRITICS = { sort: "averageCriticRating,desc", size: 6 };

const Hero = ({ movies, total }: { movies: Movie[]; total: number | undefined }) => {
  const [chosen, setChosen] = useState(0);
  const movie = movies[chosen] ?? movies[0];

  return (
    <section className="hero">
      <div className="wrap hero-grid">
        <div className="hero-text">
          <h1>Every movie gets two scores</h1>
          <p className="lead">
            One from the critics, one from the viewers. Look through{" "}
            {total ? count(total, "movie") : "the movies"}
            {DEMO
              ? " that are out of copyright, from a rocket in the eye of the Moon to the first modern zombies"
              : ""}
            , see where the two sides part, and add your own.
          </p>
          <div className="actions">
            <Link to="/movies" className="button">
              Browse the movies
            </Link>
            <Link to="/movies?sort=gap,desc" className="button button-quiet">
              Where they disagree most
            </Link>
          </div>
        </div>

        {movie ? (
          <div className="hero-show">
            <Link to={`/movies/${movie.id}`} className="hero-picture">
              <Still key={movie.id} movie={movie} eager sizes="(max-width: 960px) 100vw, 800px" />
            </Link>
            <div className="hero-caption">
              <div>
                <h2>
                  <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
                </h2>
                <p>
                  {directorsOf(movie)}, {yearOf(movie)}
                </p>
              </div>
              <dl>
                <div>
                  <dt>
                    <Mark of="critics" /> Critics
                  </dt>
                  <dd>{score(movie.averageCriticRating)}</dd>
                </div>
                <div>
                  <dt>
                    <Mark of="viewers" /> Viewers
                  </dt>
                  <dd>{score(movie.averageUserRating)}</dd>
                </div>
              </dl>
            </div>
          </div>
        ) : (
          <div className="hero-show" aria-hidden="true">
            <div className="skeleton hero-picture" />
          </div>
        )}

        {movies.length > 1 && (
          <div
            className="hero-more"
            role="group"
            aria-label="Movies on which the two sides are far apart"
          >
            {movies.map((other, index) => (
              <button
                key={other.id}
                type="button"
                aria-pressed={other.id === movie.id}
                onClick={() => setChosen(index)}
              >
                <Still movie={other} silent sizes="160px" />
                <span>{other.title}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

const Decade = ({ decade, number, not }: { decade: string; number: number; not?: number }) => {
  const { data } = useLoad<Page<Movie>>("/movies", {
    decade,
    sort: "averageCriticRating,desc",
    size: 2,
  });
  const movie = data?.content.find(({ id }) => id !== not) ?? data?.content[0];
  return (
    <li>
      <Link to={`/movies?decade=${decade}`}>
        {movie ? (
          <Still movie={movie} silent sizes="(max-width: 600px) 92vw, 420px" />
        ) : (
          <span className="skeleton still" />
        )}
        <span className="decade-name">
          {decade}s <span className="decade-count">{count(number, "movie")}</span>
        </span>
      </Link>
    </li>
  );
};

const HomeView = () => {
  usePage(
    "Movies scored by critics and by viewers",
    "Every movie has a critics' score beside a viewers' score. Search by title, decade, genre and length, keep a watchlist and write a review.",
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "MovieVault",
      url: "https://movievault.dawidolko.pl/",
    },
  );
  const apart = useLoad<Page<Movie>>("/movies", APART);
  const viewers = useLoad<Page<Movie>>("/movies", VIEWERS);
  const critics = useLoad<Page<Movie>>("/movies", CRITICS);
  const filters = useLoad<Filters>("/movies/filters");

  if (apart.failure) {
    return (
      <div className="wrap page">
        <Failed
          what="The movies"
          retry={() => {
            apart.reload();
            viewers.reload();
            critics.reload();
            filters.reload();
          }}
        />
      </div>
    );
  }

  if (apart.data?.totalElements === 0) {
    return (
      <div className="wrap page">
        <Message title="There are no movies yet" heading="h1">
          <p>Start the API with APP_DB_SEED=true to fill the catalogue with sample movies.</p>
        </Message>
      </div>
    );
  }

  const decades = Object.entries(filters.data?.decades ?? {});
  const lengths = Object.entries(filters.data?.lengths ?? {}).filter(([, number]) => number > 0);

  return (
    <>
      <Hero movies={apart.data?.content ?? []} total={filters.data?.total} />

      <section className="wrap section">
        <div className="section-head">
          <h2>Pick a decade</h2>
          <p>
            <Link to="/movies?sort=releaseDate,asc">All movies, the oldest first</Link>
          </p>
        </div>
        <ul className={`decades decades-${Math.min(decades.length, 9)}`}>
          {decades.map(([decade, number]) => (
            <Decade key={decade} decade={decade} number={number} not={apart.data?.content[0]?.id} />
          ))}
        </ul>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>What viewers like best</h2>
          <Key />
        </div>
        {viewers.data ? (
          <ul className="film-grid film-row">
            {viewers.data.content.map((movie) => (
              <FilmCard key={movie.id} movie={movie} heading="h3" />
            ))}
          </ul>
        ) : (
          <FilmCardsLoading number={6} />
        )}
      </section>

      <section className="wrap section home-split">
        <div>
          <div className="section-head">
            <h2>What critics like best</h2>
          </div>
          <ol className="ranking">
            {critics.data?.content.map((movie) => (
              <li key={movie.id}>
                <Link to={`/movies/${movie.id}`}>{movie.title}</Link>
                <span className="ranking-year">{yearOf(movie)}</span>
                <Ruler movie={movie} />
                <TwoScores movie={movie} />
                <span className="ranking-gap">{inWords(movie)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <div className="section-head">
            <h2>How much time is there?</h2>
          </div>
          <ul className="lengths">
            {lengths.map(([name, number]) => (
              <li key={name}>
                <Link to={`/movies?length=${name.toLowerCase()}&sort=duration,asc`}>
                  <span>{LENGTHS[name]}</span>
                  <span>{count(number, "movie")}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
};

export default HomeView;
