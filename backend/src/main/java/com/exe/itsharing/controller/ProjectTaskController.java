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
import com.exe.itsharing.dto.project.ProjectTaskDto;
import com.exe.itsharing.enums.entity.ProjectTaskStatus;
import com.exe.itsharing.service.project.ProjectTaskService;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.PROJECT_TASK)
public class ProjectTaskController {
    private final ProjectTaskService projectTaskService;
    private final ValidationUtils validationUtils;

    /** GET /api/project-task/{id} — Chi tiết một công việc */
    @GetMapping("/{id}")
    public ProjectTaskDto getTask(@PathVariable Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return projectTaskService.getTaskDto(id, principal);
    }

    /** POST /api/project-task — Thêm công việc mới (chủ dự án) */
    @PostMapping
    public ProjectTaskDto create(@RequestBody ProjectTaskDto dto, Principal principal) {
        return projectTaskService.create(dto, principal);
    }

    /** PUT /api/project-task/{id} — Cập nhật công việc (chủ dự án) */
    @PutMapping("/{id}")
    public ProjectTaskDto update(@PathVariable Long id, @RequestBody ProjectTaskDto dto, Principal principal) {
        return projectTaskService.update(id, dto, principal);
    }

    /** DELETE /api/project-task/{id} — Xóa công việc (chủ dự án) */
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, Principal principal) {
        projectTaskService.delete(id, principal);
    }

    /** GET /api/project-task/{id}/next-statuses — Các trạng thái có thể chuyển tới */
    @GetMapping("/{id}/next-statuses")
    public List<ProjectTaskStatus> getNextStatuses(@PathVariable Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        ProjectTaskDto task = projectTaskService.getTaskDto(id, principal);
        if (task == null) {
            return List.of();
        }
        return projectTaskService.getNextStatuses(task.getStatus());
    }

    /** PUT /api/project-task/{id}/status — Cập nhật trạng thái (body: { "status": "PROCESSING" }) */
    @PutMapping("/{id}/status")
    public ProjectTaskDto updateStatus(@PathVariable Long id, @RequestBody UpdateStatusRequest body, Principal principal) {
        return projectTaskService.updateStatus(id, body.status(), principal);
    }

    public record UpdateStatusRequest(ProjectTaskStatus status) {
    }
}
