package com.exe.itsharing.service.task;

import com.exe.itsharing.repository.task.TaskRepository;
import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.dto.task.TaskDto;
import com.exe.itsharing.entity.task.Task;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.ApplicationRepository;
import com.exe.itsharing.service.resource.ResourceService;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TaskService implements DtoMapping<Task, TaskDto> {
    private final TaskRepository taskRepository;
    private final ApplicationRepository applicationRepository;
    private final TradePostService tradePostService;
    private final UserService userService;
    private final ResourceService resourceService;
    private final TradeService tradeService;
    private final Utils utils;

    @Override
    public TaskDto toDto(Task entity) {
        if (entity == null) {
            return null;
        }

        List<ResourceDto> resourceDtos = entity.getResource().stream()
                .map(resource -> resourceService.toDto(resource))
                .toList();

        return TaskDto.builder()
                .id(entity.getId())
                .tradeId(utils.safe(() -> entity.getTrade().getId()))
                .price(entity.getPrice())
                .deadline(entity.getDeadline())
                .resource(resourceDtos)
                .approved(entity.getApproved())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    @Override
    public Task toEntity(TaskDto dto) {
        if (dto == null) {
            return null;
        }

        Trade trade = tradeService.findById(dto.getTradeId());

        return Task.builder()
                .id(dto.getId())
                .trade(trade)
                .price(dto.getPrice())
                .deadline(dto.getDeadline())
                .approved(dto.getApproved())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public Task findById(Long id) {
        return taskRepository.findById(id).orElse(null);
    }


    @Transactional
    public void send(Long tradePostId, TaskDto taskDto, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }


        try {
            Trade trade = tradeService.createIfYetAndReturn(tradePostId, principal);

            Task task = toEntity(taskDto);
            task.setTrade(trade);
            task.setApproved(null);
            taskRepository.save(task);

            tradeService.updateTradeBusinessStep(
                utils.safe(() -> task.getTrade().getTradePost().getId()), 
                TradeBusinessStep.APPLICATION, 
                TradeBusinessAction.SEND_TASK
            );
        } catch (Exception e) {
            throw new RuntimeException("Loi khi tao task: " + e.getMessage());
        };
    }

    @Transactional
    public void approve(Long taskId, boolean yesOrNo, Principal principal) {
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

        if (task.getApproved()) {
            throw new RuntimeException("Task has already been approved");
        }

        try {
            task.setApproved(yesOrNo);
            taskRepository.save(task);

            tradeService.updateTradeBusinessStep(
                utils.safe(() -> task.getTrade().getTradePost().getId()), 
                TradeBusinessStep.TASK_PENDING, 
                TradeBusinessAction.SEND_TASK
            );
        } catch (Exception e) {
            throw new RuntimeException("Loi khi chap nhan/ tu choi task: " + e.getMessage());
        };
    }

    public List<Task> findByTrade_Id(Long tradeId, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        Trade trade = tradeService.findById(tradeId);

        if (trade == null) {
            throw new RuntimeException("Bai dang khong ton tai");
        }

        User user = userService.findById(principal.getName());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (user.getRole().contains(Role.ADMIN) || user.getRole().contains(Role.MODERATOR)) {
            return taskRepository.findByTrade_Id(tradeId);
        } else if (user.getRole().contains(Role.MEMBER)) {
            return taskRepository.findByTrade_Id(tradeId).stream()
            .filter(task -> 
                task.getTrade().getTradePost().getUser().getUsername().equals(user.getUsername())
            ).toList();
        }
        return List.of();
    }

    public List<Task> findAll(Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        User user = userService.findById(principal.getName());

        if (user == null) {
            throw new RuntimeException("User not found");
        }

        if (user.getRole().contains(Role.ADMIN) || user.getRole().contains(Role.MODERATOR)) {
            return taskRepository.findAll();
        } else if (user.getRole().contains(Role.MEMBER)) {
            return taskRepository.findAll().stream()
            .filter(task -> 
                task.getTrade().getTradePost().getUser().getUsername().equals(user.getUsername())
            )
            .toList();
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

        if (!task.getTrade().getTradePost().getUser().getUsername().equals(user.getUsername())) {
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

    public boolean existsByTrade_Id(Long tradeId) {
        return taskRepository.existsByTrade_Id(tradeId);
    }

}
