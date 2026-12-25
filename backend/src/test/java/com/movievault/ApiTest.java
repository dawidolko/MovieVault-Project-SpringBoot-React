package com.movievault;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.util.Map;

/** Calls the API the way a browser does: JSON in, JSON out, the token in the header. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
abstract class ApiTest {

    static final String PASSWORD = "a-long-password";

    @Autowired
    MockMvc mvc;
    @Autowired
    ObjectMapper json;

    record Answer(int status, JsonNode body, MockHttpServletResponse raw) {
    }

    Answer call(String method, String path, String token, Object body) throws Exception {
        var request = MockMvcRequestBuilders.request(HttpMethod.valueOf(method), path);
        if (token != null) request.header("Authorization", "Bearer " + token);
        if (body != null) request.contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body));
        var response = mvc.perform(request).andReturn().getResponse();
        String text = response.getContentAsString();
        return new Answer(response.getStatus(), text.startsWith("{") || text.startsWith("[") ? json.readTree(text) : null, response);
    }

    /** A new account: its token and its id. */
    Session register(String email) throws Exception {
        Answer answer = call("POST", "/api/auth/register", null,
                Map.of("firstName", "Test", "lastName", "Person", "email", email, "password", PASSWORD));
        return new Session(answer.body().get("token").asText(), answer.body().get("user").get("id").asLong());
    }

    record Session(String token, long id) {
    }
}
