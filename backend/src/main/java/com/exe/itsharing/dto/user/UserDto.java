package com.exe.itsharing.dto.user;

import java.util.List;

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
    private List<String> roles;
    private List<String> permissions;
}
