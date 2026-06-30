package com.exe.itsharing.dto.project;

import java.time.LocalDate;

import com.exe.itsharing.enums.entity.ProjectType;
import com.exe.itsharing.enums.entity.Stage;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ProjectDto {
    private Long id;
    private ProjectType type;
    private Stage stage;
    private String name;
    private String description;
    private String website;
    private LocalDate createdAt;
    private Long conversationId;

    private String typeString;
    private String stageString;
}
