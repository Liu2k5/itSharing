package com.exe.itsharing.repository.user;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.user.User;

public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByVerificationToken(String verificationToken);

    Optional<User> findByEmail(String email);
}
