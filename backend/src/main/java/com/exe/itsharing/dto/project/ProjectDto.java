package com.exe.itsharing.dto.project;

import java.time.LocalDate;

import com.exe.itsharing.enums.entity.ProjectStatus;
import com.exe.itsharing.enums.entity.ProjectType;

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
public class ProjectDto {
    private Long id;
    private ProjectType type;
    private ProjectStatus status;
    private String name;
    private String description;
    private String website;
    private LocalDate createdAt;
    private Long conversationId;

    private String typeString;
    private String statusString;
}
