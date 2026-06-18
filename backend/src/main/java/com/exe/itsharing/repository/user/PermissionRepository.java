package com.exe.itsharing.repository.user;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.user.Permission;

public interface PermissionRepository extends JpaRepository<Permission, Long> {

}
