/* NO_PASSWORD: Not a BCrypt hash, so no password fits it. For accounts nobody signs in to with a password.
   tokenVersion: Written into every token. A new password or address raises it, which ends all other sessions.
   Old rows have no value yet, because Hibernate adds the column to an existing table.
   endSessions: Ends every session and voids a reset link sent before, so nothing issued under the old
   password or address works. */
package com.movievault.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
public class User {

    public static final String NO_PASSWORD = "!";

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(nullable = false)
    private String password;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "role_id", nullable = false)
    private Role role;

    private String avatarFilename;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    private String resetToken;
    private LocalDateTime resetTokenExpiry;

    @Column(columnDefinition = "INT DEFAULT 0")
    private Integer tokenVersion = 0;

    public Integer getTokenVersion() {
        return tokenVersion == null ? 0 : tokenVersion;
    }

    public void endSessions() {
        tokenVersion = getTokenVersion() + 1;
        resetToken = null;
        resetTokenExpiry = null;
    }

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) createdAt = LocalDateTime.now();
    }

    @Transient
    public String getAvatarUrl() {
        if (avatarFilename != null && !avatarFilename.isEmpty()) {
            return "/avatars/" + avatarFilename;
        }
        return null;
    }
}
