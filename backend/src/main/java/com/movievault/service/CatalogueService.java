/*
 * CatalogueService: how visitors look through the movies. It turns the filters of the catalogue into one query, counts
 * what each filter would find, picks movies that are alike and counts how many people gave each score. Guests of the
 * public demo are left out of the counts, as they are from the averages (ReviewRepository).
 */
package com.movievault.service;

import com.movievault.model.*;
import com.movievault.repository.*;
import jakarta.persistence.criteria.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class CatalogueService {

    /** The lengths a visitor can ask for, in minutes: from (included) and to (not included). */
    public enum Length {
        SHORT(0, 60), MEDIUM(60, 100), LONG(100, 10_000);

        private final int from;
        private final int to;

        Length(int from, int to) {
            this.from = from;
            this.to = to;
        }

        static Optional<Length> of(String name) {
            return Arrays.stream(values()).filter(length -> length.name().equalsIgnoreCase(name)).findFirst();
        }

        boolean holds(Integer minutes) {
            return minutes != null && minutes >= from && minutes < to;
        }
    }

    public record Filter(String search, Long genreId, String genre, Integer decade, String length, boolean widestGapFirst) {
    }

    private record Alike(Movie movie, double points) {
    }

    private final MovieRepository movies;
    private final MovieCastRepository cast;
    private final MovieDirectorRepository directors;
    private final ReviewRepository reviews;

    public CatalogueService(MovieRepository movies, MovieCastRepository cast, MovieDirectorRepository directors,
                            ReviewRepository reviews) {
        this.movies = movies;
        this.cast = cast;
        this.directors = directors;
        this.reviews = reviews;
    }

    public Page<Movie> find(Filter filter, Pageable page) {
        return movies.findAll(matching(filter), page);
    }

    private static Specification<Movie> matching(Filter filter) {
        return (movie, query, build) -> {
            List<Predicate> rules = new ArrayList<>();

            if (filter.search() != null && !filter.search().isBlank()) {
                for (String word : filter.search().strip().toLowerCase(Locale.ROOT).split("\\s+")) {
                    String pattern = "%" + word.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_") + "%";
                    rules.add(build.or(
                            build.like(build.lower(movie.get("title")), pattern, '\\'),
                            build.like(build.lower(movie.get("originalTitle")), pattern, '\\'),
                            movie.get("id").in(moviesOf(MovieDirector.class, pattern, query, build)),
                            movie.get("id").in(moviesOf(MovieCast.class, pattern, query, build))));
                }
            }

            if (filter.genreId() != null) {
                rules.add(build.equal(movie.join("genres").get("id"), filter.genreId()));
            }
            if (filter.genre() != null && !filter.genre().isBlank()) {
                GenreName name = Arrays.stream(GenreName.values())
                        .filter(genre -> genre.name().equalsIgnoreCase(filter.genre())).findFirst().orElse(null);
                rules.add(name == null ? build.disjunction() : build.equal(movie.join("genres").get("name"), name));
            }
            if (filter.decade() != null) {
                int from = Math.clamp(filter.decade(), 1800, 2990);
                rules.add(build.between(movie.get("releaseDate"), LocalDate.of(from, 1, 1), LocalDate.of(from + 9, 12, 31)));
            }
            Length.of(filter.length()).ifPresent(length -> rules.add(build.and(
                    build.ge(movie.get("duration"), length.from), build.lt(movie.get("duration"), length.to))));

            if (filter.widestGapFirst()) {
                Expression<Double> critics = movie.get("averageCriticRating");
                Expression<Double> viewers = movie.get("averageUserRating");
                rules.add(build.gt(critics, 0.0));
                rules.add(build.gt(viewers, 0.0));
                query.orderBy(build.desc(build.abs(build.diff(critics, viewers))), build.asc(movie.get("id")));
            }
            return build.and(rules.toArray(Predicate[]::new));
        };
    }

    /** The ids of the movies in which somebody with this name directed or played. */
    private static Subquery<Long> moviesOf(Class<?> link, String pattern, CriteriaQuery<?> query, CriteriaBuilder build) {
        Subquery<Long> ids = query.subquery(Long.class);
        Root<?> credit = ids.from(link);
        return ids.select(credit.get("movie").get("id")).where(build.or(
                build.like(build.lower(credit.get("person").get("firstName")), pattern, '\\'),
                build.like(build.lower(credit.get("person").get("lastName")), pattern, '\\')));
    }

    /** Only the genres, decades and lengths that hold a movie, each with its number, so no filter leads to an empty page. */
    public Map<String, Object> filters() {
        List<Movie> all = movies.findAll();

        Map<String, Long> genres = new TreeMap<>(all.stream()
                .flatMap(movie -> movie.getGenres().stream())
                .collect(Collectors.groupingBy(genre -> genre.getName().name(), Collectors.counting())));
        Map<Integer, Long> decades = new TreeMap<>(all.stream()
                .filter(movie -> movie.getReleaseDate() != null)
                .collect(Collectors.groupingBy(CatalogueService::decade, Collectors.counting())));
        Map<String, Long> lengths = new LinkedHashMap<>();
        for (Length length : Length.values()) {
            lengths.put(length.name(), all.stream().filter(movie -> length.holds(movie.getDuration())).count());
        }
        return Map.of("total", all.size(), "genres", genres, "decades", decades, "lengths", lengths);
    }

    /**
     * The same director counts most, then shared genres and actors, then the time. A rare genre says more than a common
     * one: two science fiction movies are closer than two dramas. Nothing in common but the time is not alike.
     */
    public List<Movie> similar(Long id, int most) {
        Movie movie = movies.findById(id).orElse(null);
        if (movie == null) return List.of();
        Set<Long> genres = genresOf(movie);
        Set<Long> directedBy = directorsOf(id);
        Set<Long> played = actorsOf(id);

        List<Movie> all = movies.findAll();
        Map<Long, Long> held = all.stream().flatMap(other -> genresOf(other).stream())
                .collect(Collectors.groupingBy(genre -> genre, Collectors.counting()));

        List<Alike> found = new ArrayList<>();
        for (Movie other : all) {
            if (other.getId().equals(id)) continue;
            double alike = 5 * common(directedBy, directorsOf(other.getId())) + 2 * common(played, actorsOf(other.getId()))
                    + genresOf(other).stream().filter(genres::contains)
                    .mapToDouble(genre -> 1 + Math.log((double) all.size() / held.get(genre))).sum();
            if (alike == 0) continue;
            boolean sameTime = movie.getReleaseDate() != null && other.getReleaseDate() != null && decade(movie) == decade(other);
            found.add(new Alike(other, alike + (sameTime ? 1 : 0)));
        }
        return found.stream()
                .sorted(Comparator.comparingDouble(Alike::points).reversed().thenComparing(alike -> alike.movie().getId()))
                .limit(most).map(Alike::movie).toList();
    }

    /** How many critics and how many viewers gave each score, from 1 to 10. */
    public Map<String, int[]> scores(Long id) {
        int[] critics = new int[10];
        int[] viewers = new int[10];
        for (Object[] row : reviews.countScores(id)) {
            int[] group = (Boolean) row[0] ? critics : viewers;
            group[((Number) row[1]).intValue() - 1] = ((Number) row[2]).intValue();
        }
        return Map.of("critics", critics, "viewers", viewers);
    }

    private static int decade(Movie movie) {
        return movie.getReleaseDate().getYear() / 10 * 10;
    }

    private static int common(Set<Long> one, Set<Long> other) {
        return (int) one.stream().filter(other::contains).count();
    }

    private static Set<Long> genresOf(Movie movie) {
        return movie.getGenres().stream().map(Genre::getId).collect(Collectors.toSet());
    }

    private Set<Long> directorsOf(Long id) {
        return directors.findByMovieId(id).stream().map(credit -> credit.getPerson().getId()).collect(Collectors.toSet());
    }

    private Set<Long> actorsOf(Long id) {
        return cast.findByMovieIdOrderByCastOrderAsc(id).stream().map(credit -> credit.getPerson().getId()).collect(Collectors.toSet());
    }
}
