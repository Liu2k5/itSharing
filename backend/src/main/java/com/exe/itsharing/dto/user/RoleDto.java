package com.exe.itsharing.dto.user;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class RoleDto {
    private Long id;
    private String code;
    private String name;
}
