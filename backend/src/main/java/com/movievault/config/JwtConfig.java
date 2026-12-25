package com.movievault.config;

import com.movievault.model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;

/**
 * Signs and reads the session tokens. The secret comes from JWT_SECRET; without one a new secret is made at every
 * start, which is safe but signs everybody out, so a public installation sets it. A token names the account by its id:
 * an address can be given up and taken by somebody else, an id cannot.
 */
@Configuration
public class JwtConfig {

    public static final String VERSION = "ver";

    private final Key key;
    private final long expirationTime;

    public JwtConfig(@Value("${jwt.secret:}") String secret, @Value("${jwt.expirationTime}") long expirationTime) {
        this.key = secret.isBlank()
                ? Keys.secretKeyFor(SignatureAlgorithm.HS256)
                : Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationTime = expirationTime;
    }

    public String generateToken(User user) {
        return Jwts.builder()
                .setSubject(user.getId().toString())
                .claim(VERSION, user.getTokenVersion())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + expirationTime))
                .signWith(key, SignatureAlgorithm.HS256)
                .compact();
    }

    public Claims validateToken(String token) {
        return Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token).getBody();
    }
}
