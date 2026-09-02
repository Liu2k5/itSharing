package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.project.ProjectDto;
import com.exe.itsharing.dto.project.ProjectTaskDto;
import com.exe.itsharing.entity.project.Project;
import com.exe.itsharing.service.project.ProjectService;
import com.exe.itsharing.service.project.ProjectTaskService;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.PROJECT)
public class ProjectController {
    private final ProjectService projectService;
    private final ProjectTaskService projectTaskService;
    private final ValidationUtils validationUtils;

    @GetMapping
    public List<ProjectDto> getProjects(Principal principal) {
        return projectService.findByPrincipal(principal).stream()
                .map(projectService::toDto)
                .toList();
    }

    @GetMapping("/{id}")
    public ProjectDto getProject(@PathVariable Long id, Principal principal) {
        Project project = validationUtils.checkNotNull(projectService.findById(id), "Không tìm thấy dự án: " + id);
        validationUtils.checkProjectMember(project, principal, "Bạn không phải thành viên của dự án này");
        return projectService.toDto(project);
    }

    @PostMapping
    public ProjectDto createProject(@RequestBody ProjectDto dto, Principal principal) {
        return projectService.toDto(projectService.create(dto, principal));
    }

    @PutMapping("/{id}")
    public ProjectDto updateProject(@PathVariable Long id, @RequestBody ProjectDto dto, Principal principal) {
        return projectService.toDto(projectService.update(id, dto, principal));
    }

    @DeleteMapping("/{id}")
    public void deleteProject(@PathVariable Long id, Principal principal) {
        projectService.delete(id, principal);
    }

    /** GET /api/project/{id}/tasks — Danh sách công việc (ProjectTask) của dự án */
    @GetMapping("/{id}/tasks")
    public List<ProjectTaskDto> getProjectTasks(@PathVariable Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkProjectMember(projectService.findById(id), principal, "Bạn không phải thành viên của dự án này");
        return projectTaskService.findDtosByProjectId(id);
    }

    /** GET /api/project/{id}/members — Danh sách thành viên */
    @GetMapping("/{id}/members")
    public List<String> getMembers(@PathVariable Long id, Principal principal) {
        validationUtils.checkProjectMember(projectService.findById(id), principal, "Bạn không phải thành viên của dự án này");
        return projectService.getMembers(id);
    }

    /** POST /api/project/{id}/members — Thêm thành viên */
    @PostMapping("/{id}/members")
    public void addMember(@PathVariable Long id, @RequestBody String username, Principal principal) {
        projectService.addMember(id, username, principal);
    }

    /** DELETE /api/project/{id}/members/{username} — Xóa thành viên */
    @DeleteMapping("/{id}/members/{username}")
    public void removeMember(@PathVariable Long id, @PathVariable String username, Principal principal) {
        projectService.removeMember(id, username, principal);
    }
}
