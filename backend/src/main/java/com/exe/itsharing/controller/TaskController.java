package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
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
    public TaskDto getTasksForTrade(@PathVariable Long tradeId, Principal principal) {
        return taskService.findTaskDtosByTradeId(tradeId, principal);
    }

    @GetMapping
    public List<TaskDto> getTasks(Principal principal) {
        return taskService.findAllTaskDtos(principal);
    }

    @PostMapping("/{tradePostId}/{tradeId}")
    public void send(@PathVariable Long tradePostId, @PathVariable Long tradeId, @RequestBody TaskDto taskDto, Principal principal) {
        taskService.send(tradePostId, tradeId == 0 ? null : tradeId, taskDto, principal);
    }

    @PostMapping("/approve/{taskId}/{tradeId}/{yesOrNo}")
    public void approve(@PathVariable Long taskId, @PathVariable Long tradeId, @PathVariable boolean yesOrNo,
                        @RequestParam(required = false) String rejectedReason, Principal principal) {
        taskService.approve(taskId, tradeId == 0 ? null : tradeId, yesOrNo, rejectedReason, principal);
    }

}
