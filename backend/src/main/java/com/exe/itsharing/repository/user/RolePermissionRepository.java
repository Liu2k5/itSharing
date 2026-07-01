package com.exe.itsharing.repository.user;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.user.RolePermission;
import com.exe.itsharing.enums.entity.Permission;
import com.exe.itsharing.enums.entity.Role;

public interface RolePermissionRepository extends JpaRepository<RolePermission, Long> {

    List<RolePermission> findByRole(Role role);

    RolePermission findByRoleAndPermission(Role role, Permission permission);

}
