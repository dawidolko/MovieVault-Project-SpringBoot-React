/*
 * DemoFilmSeeder: the collection of the public demo, films that are in the public domain in the United States. It reads
 * resources/demo/films.json, where the facts come from the Wikipedia article named beside each film, and the pictures
 * lie in frontend/public/films (CREDITS.md). The scores and the reviews in that file are made up for the demo: a few are
 * written out, the rest are scores without words, spread around the two averages the file asks for.
 */
package com.movievault.seed;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.movievault.model.*;
import com.movievault.repository.*;
import com.movievault.service.MovieService;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Component
public class DemoFilmSeeder {

    public record Collection(List<Film> films) {
    }

    public record Film(String slug, String title, String originalTitle, LocalDate released, int minutes, String country,
                       String language, List<GenreName> genres, List<Name> directors, List<Part> cast, String summary,
                       String article, double critics, double viewers, List<Words> reviews) {
    }

    public record Name(String first, String last) {
    }

    public record Part(String first, String last, String character) {
    }

    /** A written sample review. "by" is the part of the reviewer's address before the @. */
    public record Words(String by, int score, String title, String text) {
    }

    private static final String ARTICLES = "https://en.wikipedia.org/wiki/";

    private final Random chance = new Random(1902);

    private final ObjectMapper json;
    private final MovieRepository movies;
    private final GenreRepository genres;
    private final PersonRepository persons;
    private final MovieCastRepository cast;
    private final MovieDirectorRepository directors;
    private final ReviewRepository reviews;
    private final UserRepository users;
    private final MovieService movieService;

    public DemoFilmSeeder(ObjectMapper json, MovieRepository movies, GenreRepository genres, PersonRepository persons,
                          MovieCastRepository cast, MovieDirectorRepository directors, ReviewRepository reviews,
                          UserRepository users, MovieService movieService) {
        this.json = json;
        this.movies = movies;
        this.genres = genres;
        this.persons = persons;
        this.cast = cast;
        this.directors = directors;
        this.reviews = reviews;
        this.users = users;
        this.movieService = movieService;
    }

    public void seed() {
        if (movies.count() > 0) return;
        List<User> reviewers = users.findAll().stream().filter(user -> user.getRole().getName() != RoleName.ADMIN).toList();
        List<Film> films = read().films();
        for (Film film : films) {
            Movie movie = add(film);
            addReviews(film, movie, reviewers);
            movieService.recalculateRatings(movie.getId());
        }
        System.out.println("Demo seeding completed: " + films.size() + " films, " + reviews.count() + " sample reviews.");
    }

    private Collection read() {
        try (InputStream file = new ClassPathResource("demo/films.json").getInputStream()) {
            return json.readValue(file, Collection.class);
        } catch (IOException e) {
            throw new IllegalStateException("The collection of the demo cannot be read", e);
        }
    }

    private Movie add(Film film) {
        Movie movie = new Movie();
        movie.setTitle(film.title());
        movie.setOriginalTitle(film.originalTitle());
        movie.setReleaseDate(film.released());
        movie.setDuration(film.minutes());
        movie.setCountry(film.country());
        movie.setLanguage(film.language());
        movie.setDescription(film.summary());
        movie.setPosterUrl("/films/" + film.slug() + "/poster.webp");
        movie.setStillUrl("/films/" + film.slug() + "/still.webp");
        movie.setSourceUrl(ARTICLES + film.article().replace(' ', '_').replace("?", "%3F"));
        movie.setGenres(new HashSet<>(film.genres().stream().map(name -> genres.findByName(name).orElseThrow()).toList()));
        movies.save(movie);

        for (Name name : film.directors()) {
            MovieDirector credit = new MovieDirector();
            credit.setMovie(movie);
            credit.setPerson(person(name.first(), name.last()));
            directors.save(credit);
        }
        int order = 1;
        for (Part part : film.cast()) {
            MovieCast credit = new MovieCast();
            credit.setMovie(movie);
            credit.setPerson(person(part.first(), part.last()));
            credit.setCharacterName(part.character());
            credit.setCastOrder(order++);
            cast.save(credit);
        }
        return movie;
    }

    private Person person(String first, String last) {
        return persons.findFirstByFirstNameAndLastName(first, last).orElseGet(() -> {
            Person person = new Person();
            person.setFirstName(first);
            person.setLastName(last);
            return persons.save(person);
        });
    }

    private void addReviews(Film film, Movie movie, List<User> reviewers) {
        for (User reviewer : reviewers) {
            boolean critic = reviewer.getRole().getName() == RoleName.CRITIC;
            String name = reviewer.getEmail().substring(0, reviewer.getEmail().indexOf('@'));
            Words words = film.reviews().stream().filter(review -> review.by().equals(name)).findFirst().orElse(null);
            if (words == null && !critic && chance.nextDouble() < 0.25) continue;

            Review review = new Review();
            review.setMovie(movie);
            review.setUser(reviewer);
            review.setIsCriticReview(critic);
            review.setRating(words != null ? words.score() : score(critic ? film.critics() : film.viewers(), critic));
            if (words != null) {
                review.setTitle(words.title());
                review.setContent(words.text());
            }
            long lifetime = Duration.between(reviewer.getCreatedAt(), LocalDateTime.now()).toSeconds();
            review.setCreatedAt(reviewer.getCreatedAt().plusSeconds((long) (chance.nextDouble() * lifetime)));
            reviews.save(review);
        }
    }

    /** Critics stay close to each other, viewers spread wider. */
    private int score(double around, boolean critic) {
        return Math.clamp(Math.round(around + chance.nextGaussian() * (critic ? 0.7 : 1.4)), 1, 10);
    }
}
