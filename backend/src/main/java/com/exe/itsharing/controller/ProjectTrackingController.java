package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.project.ProjectTrackingDto;
import com.exe.itsharing.service.project.ProjectTaskService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.PROJECT_TRACKING)
public class ProjectTrackingController {
    private final ProjectTaskService projectTaskService;

    /** GET /api/project-tracking — Danh sách tiến độ dự án (công việc) của user hiện tại */
    @GetMapping
    public List<ProjectTrackingDto> getTracking(Principal principal) {
        return projectTaskService.getTracking(principal);
    }

    /** GET /api/project-tracking/{projectId} — Tiến độ của một dự án theo id */
    @GetMapping("/{projectId}")
    public ProjectTrackingDto getTrackingByProject(@PathVariable Long projectId, Principal principal) {
        return projectTaskService.getTrackingByProject(projectId, principal);
    }
}
