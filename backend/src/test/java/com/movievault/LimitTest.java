package com.movievault;

import org.junit.jupiter.api.Test;
import org.springframework.test.context.TestPropertySource;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

/** The limits count an address, whatever account it uses, and the demo sign-in exists in the demo only. */
@TestPropertySource(properties = {"app.limits.sign-ins-per-minute=3", "app.limits.requests-per-minute=30"})
class LimitTest extends ApiTest {

    @Test
    void anAddressRunsOutOfTries() throws Exception {
        int refused = 0;
        for (int i = 0; i < 8; i++) {
            if (call("POST", "/api/auth/login", null, Map.of("email", "nobody" + i + "@example.com", "password", "x")).status() == 429) refused++;
        }
        assertTrue(refused >= 4, "refused " + refused);

        int last = 0;
        for (int i = 0; i < 70; i++) last = Math.max(last, call("GET", "/api/genres", null, null).status());
        assertEquals(429, last);
    }

    @Test
    void theDemoSignInDoesNotExistOutsideTheDemo() throws Exception {
        assertNotEquals(200, call("POST", "/api/demo/login", null, null).status());
    }
}
