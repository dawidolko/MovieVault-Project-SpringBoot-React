package com.movievault;

import com.movievault.model.RoleName;
import com.movievault.repository.RoleRepository;
import com.movievault.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/** Accounts: what a registration accepts, whose account a request may change and when a session ends. */
class AccountTest extends ApiTest {

    @Autowired
    UserRepository users;
    @Autowired
    RoleRepository roles;

    @Test
    void aRegistrationNeedsANameAnAddressAndARealPassword() throws Exception {
        for (Map<String, String> wrong : List.of(
                Map.of("email", "not-an-address"), Map.of("firstName", " "), Map.of("password", "short"),
                Map.of("password", "          "), Map.of("password", "x".repeat(73)))) {
            var body = new HashMap<>(Map.of("firstName", "A", "lastName", "B", "email", "wrong@example.com", "password", PASSWORD));
            body.putAll(wrong);
            assertEquals(400, call("POST", "/api/auth/register", null, body).status(), wrong.toString());
        }
        assertEquals(400, call("POST", "/api/auth/register", null, Map.of()).status());
        assertEquals(401, call("POST", "/api/auth/login", null, Map.of()).status());
        assertFalse(users.existsByEmailIgnoreCase("wrong@example.com"));
    }

    @Test
    void aNewPasswordNeedsTheOldOneIsNeverBlankAndEndsTheOtherSessions() throws Exception {
        Session me = register("password@example.com");
        String path = "/api/users/" + me.id() + "/password";

        assertEquals(400, call("PUT", path, me.token(), Map.of("newPassword", "another-password")).status());
        assertEquals(400, call("PUT", path, me.token(), Map.of("currentPassword", "wrong", "newPassword", "another-password")).status());
        for (String blank : List.of("", " ", "        ")) {
            assertEquals(400, call("PUT", path, me.token(), Map.of("currentPassword", PASSWORD, "newPassword", blank)).status());
        }
        assertEquals(400, call("PUT", path, me.token(), Map.of("currentPassword", PASSWORD)).status());
        assertEquals(200, call("GET", "/api/users/me", me.token(), null).status());

        Answer changed = call("PUT", path, me.token(), Map.of("currentPassword", PASSWORD, "newPassword", "another-password"));
        assertEquals(200, changed.status());
        assertEquals(401, call("GET", "/api/users/me", me.token(), null).status());
        assertEquals(200, call("GET", "/api/users/me", changed.body().get("token").asText(), null).status());
        assertEquals(401, call("POST", "/api/auth/login", null, Map.of("email", "password@example.com", "password", PASSWORD)).status());
    }

    @Test
    void nobodyChangesTheAccountOfSomebodyElse() throws Exception {
        Session me = register("me@example.com");
        Session other = register("other@example.com");
        String path = "/api/users/" + other.id();

        assertEquals(403, call("PUT", path + "/password", me.token(), Map.of("currentPassword", PASSWORD, "newPassword", "another-password")).status());
        assertEquals(403, call("PUT", path + "/email", me.token(), Map.of("password", PASSWORD, "newEmail", "taken@example.com")).status());
        assertEquals(403, call("DELETE", path + "/avatar", me.token(), null).status());
        assertEquals(403, upload(other.id(), me.token(), new byte[]{(byte) 0x89, 'P', 'N', 'G'}));
        assertFalse(call("GET", path, null, null).raw().getContentAsString().contains("other@example.com"));
    }

    @Test
    void anAvatarIsAPictureWhateverItsNameSays() throws Exception {
        Session me = register("avatar@example.com");
        assertEquals(400, upload(me.id(), me.token(), "<script>alert(1)</script>".getBytes()));
        assertNull(users.findById(me.id()).orElseThrow().getAvatarFilename());

        assertEquals(200, upload(me.id(), me.token(), new byte[]{(byte) 0x89, 'P', 'N', 'G', 1, 2, 3}));
        String name = users.findById(me.id()).orElseThrow().getAvatarFilename();
        assertTrue(name.matches("[0-9a-f-]{36}\\.png"), name);
        assertEquals(200, call("DELETE", "/api/users/" + me.id() + "/avatar", me.token(), null).status());
    }

    @Test
    void onlyAnAdministratorChangesTheCatalogueAndTheRoleCountsAtOnce() throws Exception {
        Session me = register("role@example.com");
        Map<String, Object> film = Map.of("title", "A new film");
        assertEquals(403, call("POST", "/api/movies", me.token(), film).status());
        assertEquals(403, call("DELETE", "/api/movies/1", me.token(), null).status());
        assertEquals(403, call("PUT", "/api/persons/1", me.token(), Map.of("firstName", "X", "lastName", "Y")).status());
        assertEquals(403, call("GET", "/api/admin/users", me.token(), null).status());
        assertEquals(403, call("GET", "/api/admin/analytics/overview", me.token(), null).status());
        assertEquals(401, call("POST", "/api/movies", null, film).status());

        var user = users.findById(me.id()).orElseThrow();
        user.setRole(roles.findByName(RoleName.ADMIN).orElseThrow());
        users.save(user);
        assertEquals(200, call("POST", "/api/movies", me.token(), film).status());

        user.setRole(roles.findByName(RoleName.USER).orElseThrow());
        users.save(user);
        assertEquals(403, call("GET", "/api/admin/users", me.token(), null).status());
    }

    private int upload(long id, String token, byte[] content) throws Exception {
        return mvc.perform(MockMvcRequestBuilders.multipart("/api/users/" + id + "/avatar")
                .file(new MockMultipartFile("avatar", "../../page.html", "text/html", content))
                .header("Authorization", "Bearer " + token)).andReturn().getResponse().getStatus();
    }
}
