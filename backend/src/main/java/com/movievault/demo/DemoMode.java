package com.movievault.demo;

import com.movievault.model.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Whether this is the public demo (profile "demo"). Its visitors are guests with an address that cannot exist, and what
 * a guest writes is shown to that guest only: a public page must not carry the words of strangers.
 */
@Component
public class DemoMode {

    public static final String GUEST_DOMAIN = "@demo.invalid";

    private final boolean enabled;

    public DemoMode(@Value("${app.demo.enabled:false}") boolean enabled) {
        this.enabled = enabled;
    }

    public boolean isEnabled() {
        return enabled;
    }

    public boolean isGuest(User user) {
        return enabled && user.getEmail().endsWith(GUEST_DOMAIN);
    }
}
