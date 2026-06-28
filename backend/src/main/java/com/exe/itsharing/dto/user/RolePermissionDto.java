package com.exe.itsharing.dto.user;

import com.exe.itsharing.enums.entity.Permission;
import com.exe.itsharing.enums.entity.Role;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class RolePermissionDto {
    private Long id;
    private Role role;
    private Permission permission;
}
