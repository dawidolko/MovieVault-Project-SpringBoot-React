/* getUserById: The public card of a reviewer, without the email address, which belongs to nobody but its owner.
   uploadAvatar: The file is stored under a name of our own, with an ending that follows from its first bytes:
   the name and the type a browser sends can be anything, and a page saved as a picture would run on our
   address. */
package com.movievault.controller;

import com.movievault.config.JwtConfig;
import com.movievault.dto.UserDTO;
import com.movievault.model.User;
import com.movievault.repository.UserRepository;
import com.movievault.security.PasswordHasher;
import com.movievault.service.InputRules;
import com.movievault.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private static final Path AVATARS = Path.of("uploads", "avatars");
    private static final int LARGEST_AVATAR = 2 * 1024 * 1024;

    private final UserRepository userRepository;
    private final UserService userService;
    private final PasswordHasher passwordHasher;
    private final JwtConfig jwtConfig;

    public UserController(UserRepository userRepository, UserService userService,
                          PasswordHasher passwordHasher, JwtConfig jwtConfig) {
        this.userRepository = userRepository;
        this.userService = userService;
        this.passwordHasher = passwordHasher;
        this.jwtConfig = jwtConfig;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .map(user -> ResponseEntity.ok(userService.toDTO(user)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
                .map(user -> {
                    UserDTO card = userService.toDTO(user);
                    card.setEmail(null);
                    return ResponseEntity.ok(card);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/me")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> body) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = userRepository.findByEmail(email).orElse(null);
        if (user == null) return ResponseEntity.notFound().build();

        User updated = userService.updateProfile(user.getId(),
                body.get("firstName"), body.get("lastName"), body.get("bio"));
        return ResponseEntity.ok(userService.toDTO(updated));
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<?> changePassword(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User user = ownAccount(id);
        if (user == null) return notYours();

        if (!passwordHasher.matchPassword(body.get("currentPassword"), user.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Current password is incorrect"));
        }
        String problem = passwordHasher.problemWith(body.get("newPassword"));
        if (problem != null) return ResponseEntity.badRequest().body(Map.of("error", problem));

        user.setPassword(passwordHasher.hashPassword(body.get("newPassword")));
        user.endSessions();
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Password changed", "token", jwtConfig.generateToken(user)));
    }

    @PutMapping("/{id}/email")
    public ResponseEntity<?> changeEmail(@PathVariable Long id, @RequestBody Map<String, String> body) {
        User user = ownAccount(id);
        if (user == null) return notYours();

        if (!passwordHasher.matchPassword(body.get("password"), user.getPassword())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Password is incorrect"));
        }

        String newEmail = InputRules.email(body.get("newEmail"));
        if (userRepository.existsByEmailIgnoreCase(newEmail)) {
            return ResponseEntity.badRequest().body(Map.of("error", "Email already in use"));
        }

        user.setEmail(newEmail);
        user.endSessions();
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("token", jwtConfig.generateToken(user), "user", userService.toDTO(user)));
    }

    @PostMapping("/{id}/avatar")
    public ResponseEntity<?> uploadAvatar(@PathVariable Long id, @RequestParam("avatar") MultipartFile file) throws IOException {
        User user = ownAccount(id);
        if (user == null) return notYours();

        byte[] picture = file.getBytes();
        String ending = pictureEnding(picture);
        if (ending == null || picture.length > LARGEST_AVATAR) {
            return ResponseEntity.badRequest().body(Map.of("error", "Choose a PNG, JPEG or WebP picture of at most 2 MB"));
        }

        Files.createDirectories(AVATARS);
        String filename = UUID.randomUUID() + ending;
        Files.write(AVATARS.resolve(filename), picture);
        removeAvatarFile(user);
        user.setAvatarFilename(filename);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("avatarUrl", user.getAvatarUrl()));
    }

    @DeleteMapping("/{id}/avatar")
    public ResponseEntity<?> deleteAvatar(@PathVariable Long id) throws IOException {
        User user = ownAccount(id);
        if (user == null) return notYours();

        removeAvatarFile(user);
        user.setAvatarFilename(null);
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("message", "Avatar deleted"));
    }

    private User ownAccount(Long id) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email).filter(user -> user.getId().equals(id)).orElse(null);
    }

    private ResponseEntity<?> notYours() {
        return ResponseEntity.status(403).body(Map.of("error", "This is not your account"));
    }

    private void removeAvatarFile(User user) throws IOException {
        if (user.getAvatarFilename() != null) {
            Files.deleteIfExists(AVATARS.resolve(Path.of(user.getAvatarFilename()).getFileName()));
        }
    }

    private static String pictureEnding(byte[] file) {
        if (startsWith(file, 0, 0x89, 'P', 'N', 'G')) return ".png";
        if (startsWith(file, 0, 0xFF, 0xD8, 0xFF)) return ".jpg";
        if (startsWith(file, 0, 'R', 'I', 'F', 'F') && startsWith(file, 8, 'W', 'E', 'B', 'P')) return ".webp";
        return null;
    }

    private static boolean startsWith(byte[] file, int from, int... bytes) {
        if (file.length < from + bytes.length) return false;
        for (int i = 0; i < bytes.length; i++) {
            if ((file[from + i] & 0xFF) != bytes[i]) return false;
        }
        return true;
    }
}
