package com.exe.itsharing.entity.user;

import jakarta.persistence.Embeddable;

@Embeddable
public class RolePermissionId {
    private Long roleId;
    private Long permissionId;
}
