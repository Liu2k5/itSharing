package com.exe.itsharing.repository.user;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.user.Role;

public interface RoleRepository extends JpaRepository<Role, Long> {

}
