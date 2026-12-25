package com.movievault.repository;

import com.movievault.model.Movie;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface MovieRepository extends JpaRepository<Movie, Long>, JpaSpecificationExecutor<Movie> {

    List<Movie> findTop10ByOrderByAverageUserRatingDesc();

    @Query("SELECT m FROM Movie m ORDER BY m.createdAt DESC")
    List<Movie> findLatest(Pageable pageable);

    @Query("SELECT COUNT(m) FROM Movie m JOIN m.genres g WHERE g.id = :genreId")
    long countByGenreId(@Param("genreId") Long genreId);
}
