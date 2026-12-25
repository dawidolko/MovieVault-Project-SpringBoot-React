/*
 * CatalogueTest: looking through the collection of the demo: every filter alone and together, the order by the widest
 * gap between critics and viewers, similar movies, the spread of the scores and the parts of a person.
 */
package com.movievault;

import com.fasterxml.jackson.databind.JsonNode;
import com.movievault.service.InputRules;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.context.TestPropertySource;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@ActiveProfiles(profiles = {"demo", "test"}, inheritProfiles = false)
@TestPropertySource(properties = "app.limits.guests-per-day=1000")
class CatalogueTest extends ApiTest {

    @Autowired
    EntityManager database;
    @Autowired
    TransactionTemplate transactions;

    private JsonNode get(String path) throws Exception {
        Answer answer = call("GET", path, null, null);
        assertEquals(200, answer.status(), path);
        return answer.body();
    }

    private List<String> titles(String filter) throws Exception {
        List<String> titles = new ArrayList<>();
        get("/api/movies?size=48&" + filter).get("content").forEach(movie -> titles.add(movie.get("title").asText()));
        return titles;
    }

    private long idOf(String title) throws Exception {
        return get("/api/movies?search=" + title).get("content").get(0).get("id").asLong();
    }

    @Test
    void searchLooksInTitlesDirectorsAndActors() throws Exception {
        assertEquals(List.of("Metropolis"), titles("search=metropolis"));
        assertTrue(titles("search=keaton").containsAll(List.of("The General", "Sherlock Jr.")));
        assertTrue(titles("search=Cary Grant").contains("Charade"));
        assertEquals(List.of(), titles("search=%"));
        assertEquals(List.of(), titles("search=nothing-like-this"));
    }

    @Test
    void aSearchStaysSmallWhateverIsAsked() throws Exception {
        assertEquals(List.of("a", "b", "c", "d", "e", "f"), InputRules.searchWords("A b  c a d e f g h"));
        assertEquals(100, InputRules.searchWords("x".repeat(5000)).getFirst().length());
        assertEquals(List.of(), InputRules.searchWords("   "));
        assertEquals(List.of("Metropolis"), titles("search=metropolis" + " metropolis".repeat(200)));
        assertEquals(List.of(), titles("search=_"));
        assertEquals(34, get("/api/movies?size=100000").get("totalElements").asInt());
        assertEquals(48, get("/api/movies?size=100000").get("size").asInt());
        assertEquals(200, call("GET", "/api/movies?page=2147483647&sort=user.password,desc", null, null).status());
    }

    @Test
    void aQueryThatTakesTooLongIsStopped() {
        long start = System.nanoTime();
        assertThrows(RuntimeException.class, () -> transactions.execute(status -> database
                .createNativeQuery("select count(*) from system_range(1, 1000000) a, system_range(1, 1000000) b").getSingleResult()));
        assertTrue(Duration.ofNanos(System.nanoTime() - start).toSeconds() < 15);
    }

    @Test
    void filtersWorkAloneAndTogetherAndTheirCountsAreTrue() throws Exception {
        JsonNode filters = get("/api/movies/filters");
        assertEquals(filters.get("total").asInt(), titles("").size());
        for (var decade : filters.get("decades").properties()) {
            assertEquals(decade.getValue().asInt(), titles("decade=" + decade.getKey()).size(), decade.getKey());
        }
        for (var genre : filters.get("genres").properties()) {
            assertEquals(genre.getValue().asInt(), titles("genre=" + genre.getKey()).size(), genre.getKey());
        }
        for (var length : filters.get("lengths").properties()) {
            assertEquals(length.getValue().asInt(), titles("length=" + length.getKey()).size(), length.getKey());
        }
        assertEquals(List.of("Sherlock Jr."), titles("genre=COMEDY&decade=1920&length=SHORT"));
        assertEquals(List.of(), titles("genre=NO_SUCH_GENRE"));
    }

    @Test
    void theWidestGapComesFirst() throws Exception {
        double last = 10;
        for (JsonNode movie : get("/api/movies?size=48&sort=gap,desc").get("content")) {
            double gap = Math.abs(movie.get("averageCriticRating").asDouble() - movie.get("averageUserRating").asDouble());
            assertTrue(gap <= last + 0.0001, movie.get("title").asText());
            last = gap;
        }
        assertEquals("The Great Train Robbery", titles("sort=duration,asc").getFirst());
    }

    @Test
    void similarMoviesShareADirectorOrAGenreAndNeverHoldTheMovieItself() throws Exception {
        long general = idOf("The General");
        List<String> similar = new ArrayList<>();
        get("/api/movies/" + general + "/similar").forEach(movie -> similar.add(movie.get("title").asText()));
        assertTrue(similar.size() <= 6);
        assertFalse(similar.contains("The General"));
        assertTrue(similar.subList(0, 2).containsAll(List.of("Sherlock Jr.", "Steamboat Bill, Jr.")), similar.toString());
        assertEquals("A Trip to the Moon", get("/api/movies/" + idOf("Metropolis") + "/similar").get(0).get("title").asText());
    }

    @Test
    void theSpreadCountsEveryScoreButNotThoseOfGuests() throws Exception {
        long id = idOf("Nosferatu");
        JsonNode before = get("/api/movies/" + id + "/scores");
        int critics = 0;
        for (JsonNode count : before.get("critics")) critics += count.asInt();
        assertEquals(10, before.get("critics").size());
        assertTrue(critics > 0);

        String guest = call("POST", "/api/demo/login", null, null).body().get("token").asText();
        assertEquals(200, call("POST", "/api/reviews", guest, Map.of("movieId", id, "rating", 1, "title", "Mine", "content", "Words")).status());
        assertEquals(before, get("/api/movies/" + id + "/scores"));
    }

    @Test
    void aPersonHasTheirMoviesAndTheirParts() throws Exception {
        long id = idOf("Charade");
        long person = get("/api/movies/" + id).get("cast").get(0).get("personId").asLong();
        assertFalse(get("/api/persons/" + person).get("characters").get(String.valueOf(id)).asText().isBlank());
    }

    @Test
    void theWatchlistCarriesTheMovie() throws Exception {
        String guest = call("POST", "/api/demo/login", null, null).body().get("token").asText();
        for (JsonNode entry : call("GET", "/api/watchlist", guest, null).body()) {
            assertTrue(entry.get("movie").get("posterUrl").asText().startsWith("/films/"));
        }
    }
}
