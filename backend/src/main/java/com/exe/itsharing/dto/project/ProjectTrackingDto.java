package com.exe.itsharing.dto.project;

import java.util.List;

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
public class ProjectTrackingDto {
    private Long projectId;
    private String projectName;
    private ProjectType projectType;
    private ProjectStatus projectStatus;
    private Boolean isOwner;
    private List<ProjectTaskDto> tasks;
}
