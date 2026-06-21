package com.exe.itsharing.repository.user;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.user.RolePermission;
import com.exe.itsharing.entity.user.RolePermissionId;

public interface RolePermissionRepository extends JpaRepository<RolePermission, RolePermissionId> {

    List<RolePermission> findByRole_Code(String roleCode);

}
