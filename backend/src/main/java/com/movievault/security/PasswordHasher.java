/* problemWith: What is wrong with a new password, or null. BCrypt reads no more than 72 bytes. */
package com.movievault.security;

import com.movievault.model.User;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;

@Component
public class PasswordHasher {

    private final PasswordEncoder passwordEncoder;

    public PasswordHasher() {
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    public String problemWith(String password) {
        if (password == null || password.isBlank() || password.length() < 8) {
            return "The password needs at least 8 characters";
        }
        return password.getBytes(StandardCharsets.UTF_8).length > 72 ? "The password is too long" : null;
    }

    public String hashPassword(String password) {
        return passwordEncoder.encode(password);
    }

    public boolean matchPassword(String rawPassword, String encodedPassword) {
        return rawPassword != null && !User.NO_PASSWORD.equals(encodedPassword) && passwordEncoder.matches(rawPassword, encodedPassword);
    }
}
