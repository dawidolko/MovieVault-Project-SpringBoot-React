package com.movievault.service;

import com.movievault.dto.RegisterRequestDTO;
import com.movievault.dto.UserDTO;
import com.movievault.model.Role;
import com.movievault.model.RoleName;
import com.movievault.model.User;
import com.movievault.repository.ReviewRepository;
import com.movievault.repository.RoleRepository;
import com.movievault.repository.UserRepository;
import com.movievault.security.PasswordHasher;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordHasher passwordHasher;

    public UserService(UserRepository userRepository, RoleRepository roleRepository,
                       ReviewRepository reviewRepository, PasswordHasher passwordHasher) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.reviewRepository = reviewRepository;
        this.passwordHasher = passwordHasher;
    }

    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }

    public User register(RegisterRequestDTO dto) {
        String email = InputRules.email(dto.getEmail());
        String firstName = InputRules.required("First name", dto.getFirstName(), 60);
        String lastName = InputRules.required("Last name", dto.getLastName(), 60);
        String problem = passwordHasher.problemWith(dto.getPassword());
        if (problem != null) {
            throw new IllegalArgumentException(problem);
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new RuntimeException("Email already in use");
        }

        Role userRole = roleRepository.findByName(RoleName.USER)
                .orElseThrow(() -> new RuntimeException("USER role not found"));

        User user = new User();
        user.setFirstName(firstName);
        user.setLastName(lastName);
        user.setEmail(email);
        user.setPassword(passwordHasher.hashPassword(dto.getPassword()));
        user.setRole(userRole);

        return userRepository.save(user);
    }

    public User updateProfile(Long id, String firstName, String lastName, String bio) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (firstName != null) user.setFirstName(InputRules.required("First name", firstName, 60));
        if (lastName != null) user.setLastName(InputRules.required("Last name", lastName, 60));
        if (bio != null) user.setBio(bio.isBlank() ? null : InputRules.required("Bio", bio, 1000));
        return userRepository.save(user);
    }

    public UserDTO toDTO(User user) {
        long reviewCount = reviewRepository.countByUserId(user.getId());
        return new UserDTO(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getRole().getName().name(),
                user.getAvatarUrl(),
                user.getBio(),
                user.getCreatedAt(),
                reviewCount
        );
    }
}
