package com.exe.itsharing.dto.user;

import com.exe.itsharing.entity.user.RolePermissionId;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class RolePermissionDto {
    private RolePermissionId id;
    private Long roleId;
    private Long permissionId;
    private RoleDto role;
    private PermissionDto permission;
}
