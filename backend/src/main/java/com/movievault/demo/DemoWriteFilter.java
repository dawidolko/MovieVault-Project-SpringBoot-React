package com.movievault.demo;

import com.movievault.security.JsonError;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * In the demo every write is refused unless it stands on this list, so a route added later is closed until somebody
 * decides otherwise. Registration, passwords, e-mail, profile, pictures and administration are not on it.
 */
@Component
@Order(-200)
@ConditionalOnProperty("app.demo.enabled")
public class DemoWriteFilter extends OncePerRequestFilter {

    private static final Set<String> READS = Set.of("GET", "HEAD", "OPTIONS");
    private static final List<Pattern> ALLOWED = List.of(
            Pattern.compile("POST /api/demo/login"),
            Pattern.compile("(POST|DELETE) /api/watchlist/\\d+"),
            Pattern.compile("POST /api/reviews"),
            Pattern.compile("(PUT|DELETE) /api/reviews/\\d+"),
            Pattern.compile("POST /api/reviews/\\d+/like"));

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String call = request.getMethod() + " " + request.getRequestURI();
        if (READS.contains(request.getMethod()) || ALLOWED.stream().anyMatch(allowed -> allowed.matcher(call).matches())) {
            chain.doFilter(request, response);
        } else {
            JsonError.write(response, 403, "This is switched off in the demo.");
        }
    }
}
