package com.exe.itsharing.dto.user;

import java.util.List;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.enums.entity.Permission;
import com.exe.itsharing.enums.entity.Role;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private String username;
    private String fullname;
    private String citizenId;
    private ResourceDto avatar;
    private ResourceDto banner;
    private String password;
    private Boolean enabled;
    private Long bucket;
    private Long keptBucket;
    private List<Role> roles;
    private List<Permission> permissions;
}
