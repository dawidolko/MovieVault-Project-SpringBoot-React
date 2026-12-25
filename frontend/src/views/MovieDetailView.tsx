/*
 * MovieDetailView: one movie: its poster beside a picture from it, the facts, the two scores with the spread of all
 * votes, the cast, the reviews of critics beside those of viewers, and movies that are alike.
 */
import { useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import ConfirmDialog from "../components/ConfirmDialog";
import FilmCard from "../components/FilmCard";
import Icon from "../components/Icon";
import Message, { Failed } from "../components/Message";
import { Poster, Still } from "../components/Picture";
import ReviewForm from "../components/ReviewForm";
import { inWords, Mark, Ruler, SpreadChart } from "../components/Scores";
import { useNotification } from "../contexts/notification";
import { useUser } from "../contexts/user";
import { useWatchlist } from "../contexts/watchlist";
import { DEMO } from "../demo";
import { useEntry } from "../hooks/useEntry";
import { useLoad } from "../hooks/useLoad";
import { usePage } from "../hooks/usePage";
import { api } from "../services/api";
import type { Movie, Review, Scores } from "../types";
import { count, dayOf, fullName, hours, releasedIn, score, yearOf } from "../utils/film";
import { genreLabel } from "../utils/genreUtils";

const about = (movie: Movie) => ({
  "@context": "https://schema.org",
  "@type": "Movie",
  name: movie.title,
  ...(movie.releaseDate && { dateCreated: yearOf(movie) }),
  ...(movie.duration && { duration: `PT${movie.duration}M` }),
  ...(movie.description && { description: movie.description }),
  ...(movie.posterUrl && {
    image: new URL(movie.posterUrl, "https://movievault.dawidolko.pl").href,
  }),
  genre: movie.genres.map(genreLabel),
  director: movie.directors.map((person) => ({ "@type": "Person", name: fullName(person) })),
  actor: movie.cast.map((person) => ({ "@type": "Person", name: fullName(person) })),
  ...(movie.sourceUrl && { sameAs: movie.sourceUrl }),
});

const ReviewItem = ({ review, onLike }: { review: Review; onLike: (review: Review) => void }) => (
  <li className="review">
    <p className="review-head">
      <strong>{review.rating}</strong>
      <span>
        {fullName({ firstName: review.userFirstName, lastName: review.userLastName })}
        <time dateTime={review.createdAt}>{dayOf(review.createdAt)}</time>
      </span>
    </p>
    <h4>{review.title}</h4>
    <p>{review.content}</p>
    <button
      type="button"
      className="like"
      aria-pressed={review.likedByCurrentUser}
      aria-label={`Like the review by ${review.userFirstName} ${review.userLastName}, ${count(review.likesCount, "like")}`}
      onClick={() => onLike(review)}
    >
      <Icon name="heart" size={18} filled={review.likedByCurrentUser} /> {review.likesCount}
    </button>
  </li>
);

const ReviewColumn = ({
  side,
  reviews,
  onLike,
}: {
  side: "critics" | "viewers";
  reviews: Review[];
  onLike: (review: Review) => void;
}) => {
  const written = reviews.filter((review) => review.content);
  const silent = reviews.length - written.length;
  return (
    <div>
      <h3>
        <Mark of={side} /> {side === "critics" ? "Critics" : "Viewers"}
      </h3>
      {written.length > 0 ? (
        <ul>
          {written.map((review) => (
            <ReviewItem key={review.id} review={review} onLike={onLike} />
          ))}
        </ul>
      ) : (
        <p className="quiet">Nobody on this side has written about it yet.</p>
      )}
      {silent > 0 && (
        <p className="quiet">
          {written.length > 0 ? `${silent} more` : silent} gave a score without words.
        </p>
      )}
    </div>
  );
};

const MovieDetailView = () => {
  const { id } = useParams();
  const { data: movie, failure, loading, reload } = useLoad<Movie>(`/movies/${id}`);
  const {
    data: reviews,
    setData: setReviews,
    reload: reloadReviews,
  } = useLoad<Review[]>(`/reviews/movie/${id}`);
  const { data: spread, reload: reloadSpread } = useLoad<Scores>(`/movies/${id}/scores`);
  const { data: similar } = useLoad<Movie[]>(`/movies/${id}/similar`);
  const { userId } = useUser();
  const { has, toggle } = useWatchlist();
  const { showNotification } = useNotification();
  const enter = useEntry();
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const form = useRef<HTMLDivElement>(null);

  const shown = movie && String(movie.id) === id ? movie : null;
  const data = useMemo(() => (shown ? about(shown) : null), [shown]);
  usePage(
    shown ? `${shown.title} (${yearOf(shown)})` : failure === "missing" ? "Movie not found" : null,
    shown?.description ?? undefined,
    data,
  );

  if (failure === "missing") {
    return (
      <div className="wrap page">
        <Message title="This movie is not in the vault" heading="h1">
          <p>The address may be old or mistyped.</p>
          <Link to="/movies" className="button">
            Browse the movies
          </Link>
        </Message>
      </div>
    );
  }
  if (failure) {
    return (
      <div className="wrap page">
        <Failed what="The movie" retry={reload} />
      </div>
    );
  }
  if (!shown || loading) {
    return (
      <div className="wrap page" aria-busy="true">
        <div className="film-show" aria-hidden="true">
          <div className="skeleton skeleton-poster" />
          <div className="skeleton still" />
        </div>
        <p className="sr-only" role="status">
          Loading the movie
        </p>
      </div>
    );
  }

  const own = userId ? reviews?.find((review) => review.userId === userId) : undefined;
  const others = reviews?.filter((review) => review !== own) ?? [];
  const kept = has(shown.id);

  const saved = (review: Review) => {
    const first = !own;
    setReviews((now) => [review, ...(now ?? []).filter((other) => other.id !== review.id)]);
    setEditing(false);
    showNotification("success", first ? "Your review is published." : "Your review is changed.");
    if (!DEMO) {
      reload();
      reloadSpread();
    }
  };

  const like = async (review: Review) => {
    if (!(await enter())) return;
    try {
      const answer = await api.post(`/reviews/${review.id}/like`);
      setReviews((now) =>
        (now ?? []).map((other) =>
          other.id === review.id
            ? {
                ...other,
                likedByCurrentUser: answer.data.liked,
                likesCount: Math.max(0, other.likesCount + (answer.data.liked ? 1 : -1)),
              }
            : other,
        ),
      );
    } catch {
      showNotification("error", "The like was not saved. Try again.");
    }
  };

  const remove = async () => {
    setDeleting(false);
    if (!own) return;
    try {
      await api.delete(`/reviews/${own.id}`);
      setReviews((now) => (now ?? []).filter((review) => review.id !== own.id));
      showNotification("info", "Your review is deleted.");
      if (!DEMO) reloadSpread();
    } catch {
      showNotification("error", "The review was not deleted. Try again.");
      reloadReviews();
    }
  };

  const facts: [string, React.ReactNode][] = [
    ["Released", shown.releaseDate && releasedIn(shown.releaseDate)],
    ["Length", shown.duration && hours(shown.duration)],
    ["Country", shown.country],
    ["Sound", shown.language],
    [
      "Genre",
      shown.genres.length > 0 &&
        shown.genres.map((genre, index) => (
          <span key={genre}>
            {index > 0 && ", "}
            <Link to={`/movies?genre=${genre.toLowerCase()}`}>{genreLabel(genre)}</Link>
          </span>
        )),
    ],
  ];
  const wide = Boolean(shown.stillUrl);

  return (
    <article className="page film">
      <div className="wrap">
        {wide && (
          <div className="film-show">
            <Poster movie={shown} eager sizes="(max-width: 700px) 34vw, 320px" />
            <Still movie={shown} eager sizes="(max-width: 1320px) 75vw, 1000px" />
          </div>
        )}

        <div className={wide ? "film-top" : "film-top film-top-poster"}>
          {!wide && <Poster movie={shown} eager sizes="(max-width: 700px) 60vw, 300px" />}
          <div className="film-text">
            <h1>{shown.title}</h1>
            <p className="film-by">
              {shown.originalTitle && shown.originalTitle !== shown.title && (
                <span lang="und">{shown.originalTitle}. </span>
              )}
              {shown.directors.length > 0 && (
                <>
                  Directed by{" "}
                  {shown.directors.map((person, index) => (
                    <span key={person.id}>
                      {index > 0 && (index === shown.directors.length - 1 ? " and " : ", ")}
                      <Link to={`/people/${person.id}`}>{fullName(person)}</Link>
                    </span>
                  ))}
                </>
              )}
            </p>
            {shown.description && <p className="lead">{shown.description}</p>}
            <div className="actions">
              <button
                type="button"
                className={kept ? "button button-quiet" : "button"}
                aria-pressed={kept}
                onClick={() => toggle(shown)}
              >
                <Icon name="bookmark" filled={kept} />{" "}
                {kept ? "On your watchlist" : "Add to the watchlist"}
              </button>
              <button
                type="button"
                className="button button-quiet"
                onClick={() => {
                  form.current?.scrollIntoView({ block: "start" });
                  form.current
                    ?.querySelector<HTMLElement>("input, button")
                    ?.focus({ preventScroll: true });
                }}
              >
                <Icon name="pencil" /> {own ? "Your review" : "Write a review"}
              </button>
            </div>
          </div>

          <dl className="facts">
            {facts
              .filter(([, fact]) => fact)
              .map(([name, fact]) => (
                <div key={name}>
                  <dt>{name}</dt>
                  <dd>{fact}</dd>
                </div>
              ))}
            {shown.sourceUrl && (
              <div>
                <dt>Facts from</dt>
                <dd>
                  <a href={shown.sourceUrl}>Wikipedia</a>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      <section className="band" aria-labelledby="scores">
        <div className="wrap score-grid">
          <div>
            <h2 id="scores">{inWords(shown)}</h2>
            <dl className="big-scores">
              <div>
                <dt>
                  <Mark of="critics" /> Critics
                </dt>
                <dd>{score(shown.averageCriticRating)}</dd>
              </div>
              <div>
                <dt>
                  <Mark of="viewers" /> Viewers
                </dt>
                <dd>{score(shown.averageUserRating)}</dd>
              </div>
            </dl>
            <Ruler movie={shown} ends />
            {DEMO && <p className="small">Sample scores, made up for this demo.</p>}
          </div>
          {spread && <SpreadChart spread={spread} />}
        </div>
      </section>

      {shown.cast.length > 0 && (
        <section className="wrap section">
          <h2>Cast</h2>
          <ul className="cast">
            {shown.cast.map((person) => (
              <li key={`${person.personId}-${person.castOrder}`}>
                {person.photoUrl && <img src={person.photoUrl} alt="" loading="lazy" />}
                <span>
                  <Link to={`/people/${person.personId}`}>{fullName(person)}</Link>
                  <span>{person.characterName}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="wrap section" aria-labelledby="reviews">
        <div className="section-head">
          <h2 id="reviews">Reviews</h2>
          {DEMO && <p>Sample texts by made-up people</p>}
        </div>
        <div className="reviews">
          <ReviewColumn
            side="critics"
            reviews={others.filter((review) => review.isCriticReview)}
            onLike={like}
          />
          <ReviewColumn
            side="viewers"
            reviews={others.filter((review) => !review.isCriticReview)}
            onLike={like}
          />
          <div className="own-review" ref={form}>
            <h3>{own ? "Your review" : "Have you seen it?"}</h3>
            {own && !editing ? (
              <div className="review">
                <p className="review-head">
                  <strong>{own.rating}</strong>
                  <span>
                    You <time dateTime={own.createdAt}>{dayOf(own.createdAt)}</time>
                  </span>
                </p>
                <h4>{own.title}</h4>
                <p>{own.content}</p>
                <div className="actions">
                  <button
                    type="button"
                    className="button button-quiet"
                    onClick={() => setEditing(true)}
                  >
                    <Icon name="pencil" size={18} /> Change
                  </button>
                  <button
                    type="button"
                    className="button button-quiet"
                    onClick={() => setDeleting(true)}
                  >
                    <Icon name="trash" size={18} /> Delete
                  </button>
                </div>
              </div>
            ) : (
              <ReviewForm
                key={`${shown.id}-${own?.id ?? "new"}`}
                movieId={shown.id}
                review={own}
                onSaved={saved}
                onCancel={own ? () => setEditing(false) : undefined}
              />
            )}
          </div>
        </div>
      </section>

      {similar && similar.length > 0 && (
        <section className="wrap section">
          <div className="section-head">
            <h2>Movies like this one</h2>
          </div>
          <ul className="film-grid film-row">
            {similar.map((other) => (
              <FilmCard key={other.id} movie={other} heading="h3" />
            ))}
          </ul>
        </section>
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete your review?"
          text="It cannot be brought back."
          action="Delete the review"
          onConfirm={remove}
          onClose={() => setDeleting(false)}
        />
      )}
    </article>
  );
};

export default MovieDetailView;
