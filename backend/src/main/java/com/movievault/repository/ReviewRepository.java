package com.movievault.repository;

import com.movievault.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    List<Review> findByMovieIdOrderByCreatedAtDesc(Long movieId);
    List<Review> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Review> findByMovieIdAndUserId(Long movieId, Long userId);
    /** Guests of the public demo (DemoMode) are left out here and in the two averages: nobody else sees their reviews. */
    @Query("SELECT COUNT(r) FROM Review r WHERE r.movie.id = :movieId AND r.user.email NOT LIKE '%@demo.invalid'")
    long countByMovieId(@Param("movieId") Long movieId);

    long countByUserId(Long userId);
    boolean existsByMovieIdAndUserId(Long movieId, Long userId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.movie.id = :movieId AND r.isCriticReview = false AND r.user.email NOT LIKE '%@demo.invalid'")
    Double getAverageUserRatingByMovieId(@Param("movieId") Long movieId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.movie.id = :movieId AND r.isCriticReview = true AND r.user.email NOT LIKE '%@demo.invalid'")
    Double getAverageCriticRatingByMovieId(@Param("movieId") Long movieId);

    /** Rows of: from a critic, the score, how many gave it. */
    @Query("SELECT r.isCriticReview, r.rating, COUNT(r) FROM Review r WHERE r.movie.id = :movieId AND r.user.email NOT LIKE '%@demo.invalid' GROUP BY r.isCriticReview, r.rating")
    List<Object[]> countScores(@Param("movieId") Long movieId);

    long countByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.isCriticReview = true")
    Double getOverallAverageCriticRating();

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.isCriticReview = false")
    Double getOverallAverageUserRating();

    @Query("SELECT r.user.id, r.user.firstName, r.user.lastName, COUNT(r) FROM Review r GROUP BY r.user.id, r.user.firstName, r.user.lastName ORDER BY COUNT(r) DESC")
    List<Object[]> findMostActiveReviewers();
}
