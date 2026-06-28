package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.task.TaskResourceDto;
import com.exe.itsharing.entity.task.TaskResourceId;
import com.exe.itsharing.service.task.TaskResourceService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.TASK_RESOURCE)
public class TaskResourceController {
    private final TaskResourceService taskResourceService;

    @GetMapping("/{taskId}")
    public List<TaskResourceDto> getResourcesForTask(@PathVariable Long taskId, Principal principal) {
        return taskResourceService.findByTask_Id(taskId, principal);
    }

    @PostMapping("/{taskId}")
    public void submitResource(@PathVariable Long taskId, @RequestBody TaskResourceDto resource, Principal principal) {
        taskResourceService.submit(taskId, resource, principal);
    }

    @DeleteMapping("/{taskId}/{resourceId}")
    public void deleteResource(@PathVariable Long taskId, @PathVariable Long resourceId, Principal principal) {
        TaskResourceId id = TaskResourceId.builder()
                .taskId(taskId)
                .resourceId(resourceId)
                .build();
        taskResourceService.deleteById(id, principal);
    }

}
