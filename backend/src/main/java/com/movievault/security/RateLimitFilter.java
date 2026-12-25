package com.movievault.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Counts requests per address, not per account, so a new account brings no new quota. The counters live in memory and
 * start again with every minute or day; behind a proxy the address comes from X-Forwarded-For, which Tomcat believes
 * only from a private network (server.forward-headers-strategy=native).
 */
@Component
@Order(-300)
public class RateLimitFilter extends OncePerRequestFilter {

    /** The routes where somebody could guess a password or a code. */
    private static final Pattern SIGN_IN = Pattern.compile("(POST /api/auth/.*|PUT /api/users/\\d+/(password|email))");
    private static final String GUEST = "POST /api/demo/login";
    private static final int MOST_ADDRESSES = 20_000;

    private final Window requests;
    private final Window signIns;
    private final Window guests;

    public RateLimitFilter(@Value("${app.limits.requests-per-minute:240}") int requests,
                           @Value("${app.limits.sign-ins-per-minute:10}") int signIns,
                           @Value("${app.limits.guests-per-day:20}") int guests) {
        this.requests = new Window(requests, 60_000);
        this.signIns = new Window(signIns, 60_000);
        this.guests = new Window(guests, 86_400_000);
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/api/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String address = request.getRemoteAddr();
        String call = request.getMethod() + " " + request.getRequestURI();

        if (!requests.allows(address) || (SIGN_IN.matcher(call).matches() && !signIns.allows(address))) {
            response.setHeader("Retry-After", "60");
            JsonError.write(response, 429, "Too many requests. Wait a minute and try again.");
        } else if (GUEST.equals(call) && !guests.allows(address)) {
            JsonError.write(response, 429, "Too many guest accounts from this address today.");
        } else {
            chain.doFilter(request, response);
        }
    }

    /** Requests of every address in the current minute or day. */
    private static final class Window {

        private final int limit;
        private final long length;
        private final Map<String, Integer> counts = new HashMap<>();
        private long current;

        private Window(int limit, long length) {
            this.limit = limit;
            this.length = length;
        }

        private synchronized boolean allows(String address) {
            long now = System.currentTimeMillis() / length;
            if (now != current || counts.size() >= MOST_ADDRESSES) {
                current = now;
                counts.clear();
            }
            return counts.merge(address, 1, Integer::sum) <= limit;
        }
    }
}
