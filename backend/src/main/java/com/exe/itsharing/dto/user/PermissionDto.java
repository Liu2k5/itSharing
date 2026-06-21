package com.exe.itsharing.dto.user;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class PermissionDto {
    private Long id;
    private String code;
}
