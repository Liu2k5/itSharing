package com.exe.itsharing.repository.user;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.user.User;

public interface UserRepository extends JpaRepository<User, String> {

}
