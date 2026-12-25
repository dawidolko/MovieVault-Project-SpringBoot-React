package com.movievault.repository;

import com.movievault.model.Person;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PersonRepository extends JpaRepository<Person, Long> {
    Optional<Person> findFirstByFirstNameAndLastName(String firstName, String lastName);
    List<Person> findByLastNameContainingIgnoreCase(String lastName);
    List<Person> findByFirstNameContainingIgnoreCaseOrLastNameContainingIgnoreCase(String firstName, String lastName);
}
