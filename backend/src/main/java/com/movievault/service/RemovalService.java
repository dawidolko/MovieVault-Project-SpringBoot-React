package com.movievault.service;

import com.movievault.model.Review;
import com.movievault.model.ReviewLike;
import com.movievault.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Deletes a review, an account or a movie together with the rows that point at it; the database refuses to delete a
 * row that others still use. The scores of the movies are counted again afterwards.
 */
@Service
public class RemovalService {

    private final ReviewRepository reviews;
    private final ReviewLikeRepository likes;
    private final WatchlistRepository watchlists;
    private final UserRepository users;
    private final MovieRepository movies;
    private final MovieCastRepository casts;
    private final MovieDirectorRepository directors;
    private final MovieService movieService;

    public RemovalService(ReviewRepository reviews, ReviewLikeRepository likes, WatchlistRepository watchlists,
                          UserRepository users, MovieRepository movies, MovieCastRepository casts,
                          MovieDirectorRepository directors, MovieService movieService) {
        this.reviews = reviews;
        this.likes = likes;
        this.watchlists = watchlists;
        this.users = users;
        this.movies = movies;
        this.casts = casts;
        this.directors = directors;
        this.movieService = movieService;
    }

    @Transactional
    public void review(Review review) {
        Long movieId = review.getMovie().getId();
        likes.deleteByReviewId(review.getId());
        reviews.delete(review);
        reviews.flush();
        movieService.recalculateRatings(movieId);
    }

    @Transactional
    public void user(Long id) {
        for (ReviewLike like : likes.findByUserId(id)) {
            Review liked = like.getReview();
            liked.setLikesCount(Math.max(0, liked.getLikesCount() - 1));
            likes.delete(like);
        }
        likes.flush();
        List.copyOf(reviews.findByUserIdOrderByCreatedAtDesc(id)).forEach(this::review);
        watchlists.deleteByUserId(id);
        users.deleteById(id);
    }

    @Transactional
    public void movie(Long id) {
        for (Review review : reviews.findByMovieIdOrderByCreatedAtDesc(id)) {
            likes.deleteByReviewId(review.getId());
            reviews.delete(review);
        }
        watchlists.deleteByMovieId(id);
        casts.deleteByMovieId(id);
        directors.deleteByMovieId(id);
        movies.deleteById(id);
    }
}
