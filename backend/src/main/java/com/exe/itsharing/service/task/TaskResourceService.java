package com.exe.itsharing.service.task;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.task.TaskResourceDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.task.Task;
import com.exe.itsharing.entity.task.TaskResource;
import com.exe.itsharing.entity.task.TaskResourceId;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.TaskResourceRepository;
import com.exe.itsharing.service.resource.ResourceService;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TaskResourceService implements DtoMapping<TaskResource, TaskResourceDto> {
    private final TaskResourceRepository taskResourceRepository;
    private final TradePostService tradePostService;
    private final UserService userService;
    private final ResourceService resourceService;
    private final TaskService taskService;
    private final Utils utils;

    public TaskResourceDto toDto(TaskResource entity) {
        if (entity == null) {
            return null;
        }

        return TaskResourceDto.builder()
                .taskId(utils.safe(() -> entity.getTask().getId()))
                .resourceId(utils.safe(() -> entity.getResource().getId()))
                .build();
    }

    @Override
    public TaskResource toEntity(TaskResourceDto dto) {
        if (dto == null) {
            return null;
        }

        Task task = taskService.findById(dto.getTaskId());
        Resource resource = resourceService.findById(dto.getResourceId());
        TaskResourceId id = TaskResourceId.builder()
                .taskId(task.getId())
                .resourceId(resource.getId())
                .build();

        return TaskResource.builder()
                .id(id)
                .task(task)
                .resource(resource)
                .build();
    }

    @Transactional
    public void submit(Long taskId, TaskResourceDto taskResourceDto, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("User must be authenticated to submit evidence.");
        }

        Task task = taskService.findById(taskId);

        if (task == null) {
            throw new IllegalArgumentException("Task not found.");
        }

        try {
            TaskResource entity = toEntity(taskResourceDto);
            entity.setTask(task);
            taskResourceRepository.save(entity);
        } catch (Exception e) {
            throw new RuntimeException("Failed to submit evidence: " + e.getMessage(), e);
        }
    }

    public List<TaskResourceDto> findByTask_Id(Long taskId, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("User must be authenticated to view evidence.");
        }

        Task task = taskService.findById(taskId);

        if (task == null) {
            throw new IllegalArgumentException("Task not found.");
        }

        User user = userService.findById(principal.getName());

        if (user == null) {
            throw new IllegalArgumentException("User not found.");
        }

        Role admin = Role.ADMIN;
        Role moderator = Role.MODERATOR;
        Role member = Role.MEMBER;

        if (task.getApplicant().getUsername().equals(principal.getName()) || user.getRole().contains(admin) || user.getRole().contains(moderator)) {
            return taskResourceRepository.findByTask_Id(task.getId()).stream().map(this::toDto).toList();
        } else {
            if (user.getRole().contains(member)) {
                return taskResourceRepository.findByTask_Id(task.getId()).stream()
                .filter(taskResource -> taskResource.getTask().getApplicant().getUsername().equals(principal.getName()))
                .map(this::toDto).toList();
            }
        }

        List<TaskResource> evidences = taskResourceRepository.findByTask_Id(task.getId());
        return evidences.stream().map(this::toDto).toList();
    }

    @Transactional
    public void deleteById(TaskResourceId id, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorised");
        }
        if (!taskResourceRepository.existsById(id)) {
            throw new RuntimeException("Evidence not exist");
        }
        try {
            taskResourceRepository.deleteById(id);
        } catch (Exception e) {
            throw new RuntimeException("Error deleting evidence: " + e.getMessage());
        }
    }

}
