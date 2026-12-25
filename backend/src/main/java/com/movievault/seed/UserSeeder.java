package com.movievault.seed;

import com.movievault.demo.DemoMode;
import com.movievault.model.RoleName;
import com.movievault.model.User;
import com.movievault.repository.RoleRepository;
import com.movievault.repository.UserRepository;
import com.movievault.security.PasswordHasher;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

/**
 * Made-up accounts for trying the application. The public demo has no administrator and nobody there can sign in with a
 * password (DemoController makes guests instead).
 */
@Component
public class UserSeeder {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordHasher passwordHasher;
    private final DemoMode demo;

    public UserSeeder(UserRepository userRepository, RoleRepository roleRepository, PasswordHasher passwordHasher,
                      DemoMode demo) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordHasher = passwordHasher;
        this.demo = demo;
    }

    public void seed() {
        if (!demo.isEnabled()) createUser("Site", "Admin", "admin@movievault.com", "admin123", RoleName.ADMIN);
        createUser("Clara", "Winslow", "clara@movievault.com", "critic123", RoleName.CRITIC);
        createUser("Oliver", "Brant", "oliver@movievault.com", "critic123", RoleName.CRITIC);
        createUser("Jan", "Kowalski", "jan@movievault.com", "user123", RoleName.USER);
        createUser("Anna", "Nowak", "anna@movievault.com", "user123", RoleName.USER);
        createUser("Piotr", "Wisniewski", "piotr@movievault.com", "user123", RoleName.USER);
        createUser("Maria", "Wojcik", "maria@movievault.com", "user123", RoleName.USER);
        createUser("Tomasz", "Kaminski", "tomasz@movievault.com", "user123", RoleName.USER);
    }

    private void createUser(String firstName, String lastName, String email, String password, RoleName roleName) {
        if (userRepository.findByEmail(email).isPresent()) return;

        User user = new User();
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setEmail(email);
        user.setPassword(demo.isEnabled() ? User.NO_PASSWORD : passwordHasher.hashPassword(password));
        user.setRole(roleRepository.findByName(roleName).orElseThrow());
        user.setCreatedAt(LocalDateTime.now().minusMonths(11 - userRepository.count()));
        userRepository.save(user);
        System.out.println("Seeded user: " + email);
    }
}
