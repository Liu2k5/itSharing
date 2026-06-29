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
import com.exe.itsharing.dto.task.TaskDto;
import com.exe.itsharing.service.task.TaskService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.TASK)
public class TaskController {
    private final TaskService taskService;
    @GetMapping("/{tradePostId}")
    public List<TaskDto> getTasksForTradePost(@PathVariable Long tradePostId, Principal principal) {
        return taskService.findByPost_Id(tradePostId, principal).stream()
                .map(taskService::toDto)
                .toList();
    }

    @GetMapping
    public List<TaskDto> getTasks(Principal principal) {
        return taskService.findAll(principal).stream()
                .map(taskService::toDto)
                .toList();
    }

    @PostMapping("/{tradePostId}")
    public void createTask(@PathVariable Long tradePostId, @RequestBody TaskDto taskDto, Principal principal) {
        taskService.create(tradePostId, taskDto, principal);
    }
    
    @PutMapping("/{taskId}")
    public void updateTask(@PathVariable Long taskId, @RequestBody TaskDto taskDto, Principal principal) {
        taskService.update(taskId, taskDto, principal);
    }

    @PostMapping("/approve/{taskId}")
    public void approveTask(@PathVariable Long taskId, @RequestBody boolean approve, Principal principal) {
        taskService.approve(taskId, approve, principal);
    }

}
