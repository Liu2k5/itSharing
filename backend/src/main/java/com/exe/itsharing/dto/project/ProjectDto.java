package com.exe.itsharing.dto.project;

import java.time.LocalDate;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ProjectDto {
    private Long id;
    private Long typeId;
    private String name;
    private String description;
    private String website;
    private LocalDate createdAt;
    private Long stageId;

    private String type;
    private String stage;
}
