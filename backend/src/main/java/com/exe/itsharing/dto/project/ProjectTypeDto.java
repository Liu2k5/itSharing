package com.exe.itsharing.dto.project;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ProjectTypeDto {
    private Long id;

    private String code;

    private String name;
}
