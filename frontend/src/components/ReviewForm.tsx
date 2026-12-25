/*
 * ReviewForm: a score from 1 to 10, a title and a few sentences, for a new review and for changing an old one. Without
 * an account the form works all the same: sending it makes a guest first (useEntry). What was typed stays on an error.
 */
import { FormEvent, useState } from "react";
import { DEMO } from "../demo";
import { useEntry } from "../hooks/useEntry";
import { api, reasonOf } from "../services/api";
import type { Review } from "../types";

type Props = {
  movieId: number;
  review?: Review;
  onSaved: (review: Review) => void;
  onCancel?: () => void;
};

const ReviewForm = ({ movieId, review, onSaved, onCancel }: Props) => {
  const enter = useEntry();
  const [rating, setRating] = useState(review?.rating ?? 0);
  const [title, setTitle] = useState(review?.title ?? "");
  const [content, setContent] = useState(review?.content ?? "");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!rating) {
      setError("Choose a score from 1 to 10.");
      return;
    }
    if (!title.trim() || !content.trim()) {
      setError("Write a title and at least one sentence.");
      return;
    }
    setError("");
    setSending(true);
    if (await enter()) {
      try {
        const body = { rating, title, content };
        const answer = review
          ? await api.put(`/reviews/${review.id}`, body)
          : await api.post("/reviews", { movieId, ...body });
        onSaved(answer.data);
      } catch (failure) {
        setError(
          reasonOf(failure, "The review was not saved. Your text is still here, try again."),
        );
      }
    }
    setSending(false);
  };

  return (
    <form className="review-form" onSubmit={send} noValidate>
      <fieldset className="rating">
        <legend>Your score</legend>
        <div>
          {Array.from({ length: 10 }, (_, index) => index + 1).map((number) => (
            <label key={number}>
              <input
                type="radio"
                name={`rating-${movieId}`}
                value={number}
                checked={rating === number}
                onChange={() => setRating(number)}
              />
              <span>{number}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor={`title-${movieId}`}>Title</label>
        <input
          id={`title-${movieId}`}
          type="text"
          maxLength={120}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </div>
      <div className="field">
        <label htmlFor={`content-${movieId}`}>Your review</label>
        <textarea
          id={`content-${movieId}`}
          rows={4}
          maxLength={5000}
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button type="submit" className="button" disabled={sending}>
          {sending ? "Saving" : review ? "Save the changes" : "Publish the review"}
        </button>
        {onCancel && (
          <button type="button" className="button button-quiet" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
      {DEMO && (
        <p className="small">
          In this demo only you see your review, it does not change the scores, and it is deleted
          tonight.
        </p>
      )}
    </form>
  );
};

export default ReviewForm;
