package com.exe.itsharing.repository.user;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.user.User;

public interface UserRepository extends JpaRepository<User, String> {
    Optional<User> findByVerificationToken(String verificationToken);

    Optional<User> findByEmail(String email);

    /** Người dùng có avatar là tài nguyên (để set null khi xóa resource). */
    List<User> findByAvatar_Id(Long resourceId);

    /** Người dùng có banner là tài nguyên (để set null khi xóa resource). */
    List<User> findByBanner_Id(Long resourceId);

    boolean existsByEmail(String email);
}
