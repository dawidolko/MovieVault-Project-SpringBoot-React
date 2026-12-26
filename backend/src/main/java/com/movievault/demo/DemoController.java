package com.movievault.demo;

import com.movievault.config.JwtConfig;
import com.movievault.model.RoleName;
import com.movievault.model.User;
import com.movievault.repository.MovieRepository;
import com.movievault.repository.RoleRepository;
import com.movievault.repository.UserRepository;
import com.movievault.service.UserService;
import com.movievault.service.WatchlistService;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.UUID;

/**
 * The one-click sign-in of the public demo. Every click makes a guest of its own with three movies on the watchlist,
 * so visitors never see each other. The account has no password, and the whole database is gone after the night.
 * MOST_ACCOUNTS: Far above a busy day; it keeps the database, which lives in memory, from growing without an
 * end.
 */
@RestController
@RequestMapping("/api/demo")
@ConditionalOnProperty("app.demo.enabled")
public class DemoController {

    private static final int MOST_ACCOUNTS = 3000;

    private final UserRepository users;
    private final RoleRepository roles;
    private final MovieRepository movies;
    private final WatchlistService watchlist;
    private final UserService userService;
    private final JwtConfig jwtConfig;

    public DemoController(UserRepository users, RoleRepository roles, MovieRepository movies,
                          WatchlistService watchlist, UserService userService, JwtConfig jwtConfig) {
        this.users = users;
        this.roles = roles;
        this.movies = movies;
        this.watchlist = watchlist;
        this.userService = userService;
        this.jwtConfig = jwtConfig;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login() {
        if (users.count() >= MOST_ACCOUNTS) {
            return ResponseEntity.status(503).body(Map.of("error", "The demo is full for today. Come back tomorrow."));
        }

        User guest = new User();
        guest.setFirstName("Guest");
        guest.setLastName("Reviewer");
        guest.setEmail(UUID.randomUUID() + DemoMode.GUEST_DOMAIN);
        guest.setPassword(User.NO_PASSWORD);
        guest.setRole(roles.findByName(RoleName.USER).orElseThrow());
        users.save(guest);

        movies.findTop10ByOrderByAverageUserRatingDesc().stream().skip(2).limit(3)
                .forEach(movie -> watchlist.add(guest.getId(), movie.getId()));

        return ResponseEntity.ok(Map.of("token", jwtConfig.generateToken(guest), "user", userService.toDTO(guest)));
    }
}
