package com.movievault.config;

import com.movievault.demo.DemoMode;
import com.movievault.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

/** Who may call what. The catalogue is open, only an administrator changes it, everything else needs an account. */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final DemoMode demo;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter, DemoMode demo) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.demo = demo;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .authorizeHttpRequests(auth -> {
                auth.requestMatchers("/error", "/api/auth/**", "/api/demo/login", "/avatars/**", "/actuator/health/**").permitAll()
                    .requestMatchers(HttpMethod.GET, "/api/movies/**", "/api/genres/**", "/api/persons/**", "/api/reviews/movie/**", "/api/users/{id:\\d+}", "/api/watchlist/check/**").permitAll();
                /*
                 * The statistics hold numbers and the names of made-up reviewers, so a guest of the demo may read them.
                 * The list of accounts stays closed.
                 */
                if (demo.isEnabled()) {
                    auth.requestMatchers(HttpMethod.GET, "/api/admin/analytics/**").authenticated();
                }
                auth.requestMatchers("/api/admin/**", "/api/movies/**", "/api/persons/**").hasRole("ADMIN")
                    .anyRequest().authenticated();
            })
            .exceptionHandling(errors -> errors.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
