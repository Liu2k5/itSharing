package com.exe.itsharing.service.task;

import com.exe.itsharing.repository.task.TaskRepository;
import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.task.TaskDto;
import com.exe.itsharing.entity.task.Task;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.Role;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.RoleEnum;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.ApplicationRepository;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.user.RoleService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TaskService implements DtoMapping<Task, TaskDto> {
    private final TaskRepository taskRepository;
    private final ApplicationRepository applicationRepository;
    private final TradePostService tradePostService;
    private final UserService userService;
    private final RoleService roleService;
    private final Utils utils;

    @Override
    public TaskDto toDto(Task entity) {
        return TaskDto.builder()
                .id(entity.getId())
                .postId(utils.safe(() -> entity.getPost().getId()))
                .applicantUsername(utils.safe(() -> entity.getApplicant().getUsername()))
                .price(entity.getPrice())
                .deadline(entity.getDeadline())
                .approved(entity.getApproved())
                .createdAt(entity.getCreatedAt())
                .postTitle(utils.safe(() -> entity.getPost().getTitle()))
                .applicantFullname(utils.safe(() -> entity.getApplicant().getFullname()))
                .build();
    }

    @Override
    public Task toEntity(TaskDto dto) {
        return Task.builder()
                .id(dto.getId())
                .price(dto.getPrice())
                .deadline(dto.getDeadline())
                .approved(dto.getApproved())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public Task findById(Long id) {
        return taskRepository.findById(id).orElse(null);
    }


    public void create(Long tradePostId, TaskDto taskDto, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        TradePost tradePost = tradePostService.findById(tradePostId);

        if (tradePost == null) {
            throw new RuntimeException("Bai dang khong ton tai");
        }

        if (taskDto == null) {
            throw new RuntimeException("TaskDto khong duoc de trong");
        }

        try {
            Task task = toEntity(taskDto);
            taskRepository.save(task);
        } catch (Exception e) {
            throw new RuntimeException("Loi khi tao task: " + e.getMessage());
        };
    }

    public void approve(Long taskId, boolean approve, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        Task task = taskRepository.findById(taskId).orElse(null);

        if (task == null) {
            throw new RuntimeException("Task khong ton tai");
        }

        User user = userService.findById(principal.getName());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (!task.getApplicant().getUsername().equals(user.getUsername())) {
            throw new RuntimeException("Unauthorized: User is not the applicant of the task");
        }

        if (task.getApproved()) {
            throw new RuntimeException("Task has already been approved");
        }

        try {
            task.setApproved(approve);
            taskRepository.save(task);
        } catch (Exception e) {
            throw new RuntimeException("Loi khi chap nhan task: " + e.getMessage());
        };
    }

    public List<TaskDto> findByPost_Id(Long tradePostId, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        TradePost tradePost = tradePostService.findById(tradePostId);

        if (tradePost == null) {
            throw new RuntimeException("Bai dang khong ton tai");
        }

        User user = userService.findById(principal.getName());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        Role admin = roleService.get(RoleEnum.ADMIN.name());
        Role moderator = roleService.get(RoleEnum.MODERATOR.name());
        Role member = roleService.get(RoleEnum.MEMBER.name());

        if (user.getRole().contains(admin) || user.getRole().contains(moderator)) {
            return taskRepository.findByPost_Id(tradePostId).stream().map(this::toDto).toList();
        } else if (user.getRole().contains(member)) {
            return taskRepository.findByPost_Id(tradePostId).stream()
            .filter(task -> 
                task.getPost().getUser().getUsername().equals(user.getUsername()) ||
                task.getApplicant().getUsername().equals(user.getUsername())
            )
            .map(this::toDto).toList();
        }
        return List.of();
    }

    public List<TaskDto> findAll(Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        User user = userService.findById(principal.getName());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        Role admin = roleService.get(RoleEnum.ADMIN.name());
        Role moderator = roleService.get(RoleEnum.MODERATOR.name());
        Role member = roleService.get(RoleEnum.MEMBER.name());

        if (user.getRole().contains(admin) || user.getRole().contains(moderator)) {
            return taskRepository.findAll().stream().map(this::toDto).toList();
        } else if (user.getRole().contains(member)) {
            return taskRepository.findAll().stream()
            .filter(task -> 
                task.getPost().getUser().getUsername().equals(user.getUsername()) ||
                task.getApplicant().getUsername().equals(user.getUsername())
            )
            .map(this::toDto).toList();
        }
        return List.of();
    }

    public void update(Long taskId, TaskDto taskDto, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        Task task = toEntity(taskDto);

        if (task == null) {
            throw new RuntimeException("Task khong ton tai");
        }

        User user = userService.findById(principal.getName());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (!task.getPost().getUser().getUsername().equals(user.getUsername())) {
            throw new RuntimeException("Unauthorized: User is not the owner of the task");
        }

        try {
            task.setId(taskId);
            task.setPrice(taskDto.getPrice());
            task.setDeadline(taskDto.getDeadline());
            task.setApproved(null);
            taskRepository.save(task);
        } catch (Exception e) {
            throw new RuntimeException("Loi khi cap nhat task: " + e.getMessage());
        };
    }

}
