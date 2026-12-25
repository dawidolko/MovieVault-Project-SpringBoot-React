package com.movievault;

import com.movievault.model.RoleName;
import com.movievault.repository.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/** What the public demo opens, what it refuses and what visitors see of each other. */
@ActiveProfiles(profiles = {"demo", "test"}, inheritProfiles = false)
@TestPropertySource(properties = "app.limits.guests-per-day=1000")
class DemoTest extends ApiTest {

    @Autowired
    UserRepository users;
    @Autowired
    RoleRepository roles;
    @Autowired
    MovieRepository movies;
    @Autowired
    PersonRepository persons;

    private String guest() throws Exception {
        return call("POST", "/api/demo/login", null, null).body().get("token").asText();
    }

    @Test
    void everyClickMakesAGuestWithAWatchlist() throws Exception {
        String first = guest();
        assertNotEquals(call("GET", "/api/users/me", first, null).body().get("id"), call("GET", "/api/users/me", guest(), null).body().get("id"));
        assertEquals(3, call("GET", "/api/watchlist", first, null).body().size());
    }

    @Test
    void thePagesMayCallTheApiFromTheirAddressAndOthersMayNot() throws Exception {
        for (var entry : Map.of("https://movievault.dawidolko.pl", 200, "https://example.com", 403).entrySet()) {
            var request = MockMvcRequestBuilders.post("/api/demo/login").header("Origin", entry.getKey());
            assertEquals(entry.getValue(), mvc.perform(request).andReturn().getResponse().getStatus(), entry.getKey());
        }
    }

    @Test
    void nothingPersonalCanBeLeftAndNothingSharedCanBeChanged() throws Exception {
        String token = guest();
        long id = call("GET", "/api/users/me", token, null).body().get("id").asLong();
        for (String call : List.of("POST /api/auth/register", "POST /api/auth/login", "POST /api/auth/password/reset-request",
                "POST /api/auth/password/reset", "PUT /api/users/me", "PUT /api/users/" + id + "/password", "PUT /api/users/" + id + "/email",
                "POST /api/users/" + id + "/avatar", "DELETE /api/users/" + id + "/avatar", "POST /api/movies", "DELETE /api/movies/1",
                "POST /api/persons", "PUT /api/admin/users/1/role", "DELETE /api/admin/users/1", "POST /api/something-new", "PATCH /api/reviews/1")) {
            String[] parts = call.split(" ");
            assertEquals(403, call(parts[0], parts[1], token, Map.of()).status(), call);
        }
        assertEquals(403, call("GET", "/api/admin/users", token, null).status());
        assertEquals(200, call("GET", "/api/admin/analytics/overview", token, null).status());
        assertEquals(401, call("GET", "/api/admin/analytics/overview", null, null).status());
    }

    @Test
    void onlyTheAuthorSeesTheReviewOfAGuest() throws Exception {
        String author = guest();
        long id = call("GET", "/api/users/me", author, null).body().get("id").asLong();
        var before = call("GET", "/api/movies/5", null, null).body();
        assertEquals(200, call("POST", "/api/reviews", author, Map.of("movieId", 5, "rating", 1, "title", "Mine", "content", "words of a stranger")).status());

        assertTrue(call("GET", "/api/reviews/movie/5", author, null).raw().getContentAsString().contains("words of a stranger"));
        for (String reader : new String[]{null, guest()}) {
            assertFalse(call("GET", "/api/reviews/movie/5", reader, null).raw().getContentAsString().contains("words of a stranger"));
        }
        assertEquals(0, call("GET", "/api/reviews/user/" + id, guest(), null).body().size());
        assertEquals(before, call("GET", "/api/movies/5", null, null).body());
    }

    @Test
    void thereIsNoAdministratorAndNoPassword() {
        long admin = roles.findByName(RoleName.ADMIN).orElseThrow().getId();
        assertEquals(0, users.countByRoleId(admin));
        assertTrue(users.findAll().stream().allMatch(user -> user.getPassword().equals("!")));
        assertTrue(persons.findAll().stream().allMatch(person -> person.getPhotoUrl() == null));
    }

    @Test
    void everyPictureIsAFileOfThisRepositoryWithACredit() throws Exception {
        Path pages = Path.of("..", "frontend", "public");
        String credits = Files.readString(Path.of("..", "CREDITS.md"));
        assertEquals(34, movies.count());
        for (var movie : movies.findAll()) {
            for (String picture : List.of(movie.getPosterUrl(), movie.getStillUrl())) {
                assertTrue(picture.startsWith("/films/"), picture);
                assertTrue(Files.exists(pages.resolve(picture.substring(1))), picture);
                assertTrue(Files.exists(pages.resolve(picture.substring(1).replace(".webp", "-small.webp"))), picture);
            }
            assertTrue(credits.contains("| " + movie.getTitle() + " |"), movie.getTitle());
            assertTrue(movie.getSourceUrl().startsWith("https://en.wikipedia.org/wiki/"), movie.getTitle());
        }
    }
}
