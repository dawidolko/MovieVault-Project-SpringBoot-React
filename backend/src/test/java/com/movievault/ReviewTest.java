package com.movievault;

import com.movievault.model.RoleName;
import com.movievault.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/** Reviews, the two scores of a movie and what happens to them when something is deleted. */
class ReviewTest extends ApiTest {

    @Autowired
    UserRepository users;
    @Autowired
    RoleRepository roles;
    @Autowired
    MovieRepository movies;
    @Autowired
    ReviewRepository reviews;
    @Autowired
    WatchlistRepository watchlists;

    private Map<String, Object> review(long movie, Object rating) {
        return Map.of("movieId", movie, "rating", rating, "title", "A title", "content", "Some words");
    }

    private long emptyMovie(String admin) throws Exception {
        return call("POST", "/api/movies", admin, Map.of("title", "Empty")).body().get("id").asLong();
    }

    private String withRole(String email, RoleName role) throws Exception {
        Session session = register(email);
        var user = users.findById(session.id()).orElseThrow();
        user.setRole(roles.findByName(role).orElseThrow());
        users.save(user);
        return session.token();
    }

    @Test
    void criticsAndUsersHaveScoresOfTheirOwn() throws Exception {
        String admin = withRole("admin-scores@example.com", RoleName.ADMIN);
        String critic = withRole("critic-scores@example.com", RoleName.CRITIC);
        long movie = emptyMovie(admin);

        assertEquals(200, call("POST", "/api/reviews", critic, review(movie, 9)).status());
        assertEquals(200, call("POST", "/api/reviews", register("user1-scores@example.com").token(), review(movie, 4)).status());
        assertEquals(200, call("POST", "/api/reviews", register("user2-scores@example.com").token(), review(movie, 5)).status());

        var scores = call("GET", "/api/movies/" + movie, null, null).body();
        assertEquals(9.0, scores.get("averageCriticRating").asDouble());
        assertEquals(4.5, scores.get("averageUserRating").asDouble());
        assertEquals(3, scores.get("reviewCount").asInt());
    }

    @Test
    void aReviewNeedsAWholeRatingFromOneToTenAndWords() throws Exception {
        String token = register("rating@example.com").token();
        for (Object wrong : List.of(0, 11, -5, 1000, 7.5, "9")) {
            assertEquals(400, call("POST", "/api/reviews", token, review(1, wrong)).status(), String.valueOf(wrong));
        }
        for (String field : List.of("title", "content", "movieId", "rating")) {
            var body = new HashMap<>(review(1, 5));
            body.remove(field);
            assertEquals(400, call("POST", "/api/reviews", token, body).status(), field);
        }
        var saved = call("POST", "/api/reviews", token, review(1, 5));
        assertEquals(200, saved.status());
        assertEquals(400, call("POST", "/api/reviews", token, review(1, 5)).status());
        assertEquals(400, call("PUT", "/api/reviews/" + saved.body().get("id"), token, Map.of("rating", 99)).status());
    }

    @Test
    void aReviewWithLikesCanBeDeletedByItsAuthorOnly() throws Exception {
        String author = register("author@example.com").token();
        String reader = register("reader@example.com").token();
        String path = "/api/reviews/" + call("POST", "/api/reviews", author, review(2, 6)).body().get("id");

        assertTrue(call("POST", path + "/like", reader, null).body().get("liked").asBoolean());
        assertEquals(403, call("DELETE", path, reader, null).status());
        assertEquals(403, call("PUT", path, reader, Map.of("rating", 1)).status());
        assertEquals(200, call("DELETE", path, author, null).status());
        assertEquals(404, call("POST", path + "/like", reader, null).status());
    }

    @Test
    void deletingAnAccountOrAMovieTakesTheRestAlong() throws Exception {
        String admin = withRole("admin-delete@example.com", RoleName.ADMIN);
        Session gone = register("gone@example.com");
        long movie = emptyMovie(admin);
        call("POST", "/api/reviews", gone.token(), review(movie, 3));
        call("POST", "/api/watchlist/" + movie, gone.token(), null);
        var other = call("GET", "/api/reviews/movie/1", null, null).body().get(0);
        call("POST", "/api/reviews/" + other.get("id") + "/like", gone.token(), null);

        assertEquals(200, call("DELETE", "/api/admin/users/" + gone.id(), admin, null).status());
        assertEquals(401, call("GET", "/api/users/me", gone.token(), null).status());
        assertEquals(0.0, movies.findById(movie).orElseThrow().getAverageUserRating());
        assertEquals(other.get("likesCount").asInt(), reviews.findById(other.get("id").asLong()).orElseThrow().getLikesCount());

        call("POST", "/api/watchlist/3", admin, null);
        assertEquals(200, call("DELETE", "/api/movies/3", admin, null).status());
        assertEquals(404, call("GET", "/api/movies/3", null, null).status());

        long own = users.findByEmail("admin-delete@example.com").orElseThrow().getId();
        assertEquals(400, call("DELETE", "/api/admin/users/" + own, admin, null).status());
    }

    @Test
    void theCatalogueAnswersOnlySensiblePages() throws Exception {
        assertEquals(48, call("GET", "/api/movies?size=100000", null, null).body().get("content").size());
        assertEquals(200, call("GET", "/api/movies?size=-1&page=-4&sort=genres.name,asc", null, null).status());
        assertEquals(200, call("GET", "/api/movies?sort=,", null, null).status());
        assertEquals(200, call("GET", "/api/movies?sort=title,asc&search=matrix", null, null).status());
    }
}
