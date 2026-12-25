/* MyReviewsView: what the account has written, to read again, change or delete. */
import { useState } from "react";
import { Link } from "react-router";
import ConfirmDialog from "../components/ConfirmDialog";
import Icon from "../components/Icon";
import Message, { Failed } from "../components/Message";
import { Poster } from "../components/Picture";
import ReviewForm from "../components/ReviewForm";
import { useNotification } from "../contexts/notification";
import { useUser } from "../contexts/user";
import { DEMO } from "../demo";
import { useLoad } from "../hooks/useLoad";
import { usePage } from "../hooks/usePage";
import { api } from "../services/api";
import type { Review } from "../types";
import { count, dayOf } from "../utils/film";

const MyReviewsView = () => {
  usePage("My reviews", "The reviews you wrote, to read again, change or delete.");
  const { userId, loading: userLoading } = useUser();
  const { showNotification } = useNotification();
  const {
    data: reviews,
    setData,
    failure,
    reload,
  } = useLoad<Review[]>(userId ? `/reviews/user/${userId}` : null);
  const [editing, setEditing] = useState<number | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);

  if (failure)
    return (
      <div className="wrap page">
        <Failed what="Your reviews" retry={reload} />
      </div>
    );
  if (userLoading || (userId && !reviews)) {
    return (
      <div className="wrap page" aria-busy="true">
        <div className="skeleton skeleton-row" />
        <div className="skeleton skeleton-row" />
      </div>
    );
  }
  if (!reviews || reviews.length === 0) {
    return (
      <div className="wrap page">
        <Message title="You have not written a review yet" heading="h1">
          <p>
            Open a movie you know, give it a score and say why.
            {DEMO &&
              !userId &&
              " Publishing the first one makes a guest account, no sign-up needed."}
          </p>
          <Link to="/movies" className="button">
            Find a movie
          </Link>
        </Message>
      </div>
    );
  }

  const remove = async (review: Review) => {
    setDeleting(null);
    try {
      await api.delete(`/reviews/${review.id}`);
      setData((now) => (now ?? []).filter((other) => other.id !== review.id));
      showNotification("info", `Your review of ${review.movieTitle} is deleted.`);
    } catch {
      showNotification("error", "The review was not deleted. Try again.");
    }
  };

  return (
    <div className="wrap page">
      <div className="page-head">
        <div>
          <h1>My reviews</h1>
          <p className="lead">{count(reviews.length, "review")}</p>
        </div>
      </div>
      <ul className="rows rows-reviews">
        {reviews.map((review) => (
          <li key={review.id}>
            <Poster
              movie={{
                title: review.movieTitle,
                posterUrl: review.moviePosterUrl,
                releaseDate: null,
              }}
              silent
              sizes="110px"
            />
            <div>
              <h2>
                <Link to={`/movies/${review.movieId}`}>{review.movieTitle}</Link>
              </h2>
              {editing === review.id ? (
                <ReviewForm
                  movieId={review.movieId}
                  review={review}
                  onCancel={() => setEditing(null)}
                  onSaved={(saved) => {
                    setData((now) =>
                      (now ?? []).map((other) => (other.id === saved.id ? saved : other)),
                    );
                    setEditing(null);
                    showNotification("success", "Your review is changed.");
                  }}
                />
              ) : (
                <div className="review">
                  <p className="review-head">
                    <strong>{review.rating}</strong>
                    <time dateTime={review.createdAt}>{dayOf(review.createdAt)}</time>
                  </p>
                  {review.title && <h3>{review.title}</h3>}
                  {review.content && <p>{review.content}</p>}
                  <div className="actions">
                    <button
                      type="button"
                      className="button button-quiet"
                      onClick={() => setEditing(review.id)}
                      aria-label={`Change the review of ${review.movieTitle}`}
                    >
                      <Icon name="pencil" size={18} /> Change
                    </button>
                    <button
                      type="button"
                      className="button button-quiet"
                      onClick={() => setDeleting(review)}
                      aria-label={`Delete the review of ${review.movieTitle}`}
                    >
                      <Icon name="trash" size={18} /> Delete
                    </button>
                  </div>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {deleting && (
        <ConfirmDialog
          title={`Delete your review of ${deleting.movieTitle}?`}
          text="It cannot be brought back."
          action="Delete the review"
          onConfirm={() => remove(deleting)}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
};

export default MyReviewsView;
