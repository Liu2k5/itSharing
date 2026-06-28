package com.exe.itsharing.dto.user;

import java.util.List;

import com.exe.itsharing.enums.entity.Permission;
import com.exe.itsharing.enums.entity.Role;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class UserDto {
    private String username;
    private String fullname;
    private String citizenId;
    private String avatarUrl;
    private Boolean enabled;
    private Long bucket;
    private Long keptBucket;
    private List<Role> roles;
    private List<Permission> permissions;
}
