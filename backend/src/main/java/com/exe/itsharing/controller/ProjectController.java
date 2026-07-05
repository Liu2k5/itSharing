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
import com.exe.itsharing.service.project.ProjectService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.PROJECT)
public class ProjectController {
    private final ProjectService projectService;

    @GetMapping
    public List<ProjectDto> getProjects() {
        return projectService.findAll().stream()
                .map(projectService::toDto)
                .toList();
    }

    @GetMapping("/{id}")
    public ProjectDto getProject(@PathVariable Long id) {
        return projectService.toDto(projectService.findById(id));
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
}
