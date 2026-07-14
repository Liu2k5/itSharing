package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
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
    @GetMapping("/by-post/{tradePostId}")
    public List<TaskDto> getTasksByTradePost(@PathVariable Long tradePostId, Principal principal) {
        return taskService.findTaskDtosByTradePostId(tradePostId, principal);
    }

    @GetMapping("/{tradeId}")
    public List<TaskDto> getTasksForTrade(@PathVariable Long tradeId, Principal principal) {
        return taskService.findTaskDtosByTradeId(tradeId, principal);
    }

    @GetMapping
    public List<TaskDto> getTasks(Principal principal) {
        return taskService.findAllTaskDtos(principal);
    }

    @PostMapping("/{tradePostId}/{username1}/{username2}")
    public void send(@PathVariable Long tradePostId, @RequestBody TaskDto taskDto, @PathVariable String username1, @PathVariable String username2, Principal principal) {
        taskService.send(tradePostId, taskDto, username1, username2, principal);
    }

    @PostMapping("/approve/{taskId}/{yesOrNo}/{username1}/{username2}")
    public void approve(@PathVariable Long taskId, @PathVariable boolean yesOrNo, @PathVariable String username1, @PathVariable String username2, Principal principal) {
        taskService.approve(taskId, yesOrNo, username1, username2, principal);
    }

}
