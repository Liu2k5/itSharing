package com.exe.itsharing.service.task;

import com.exe.itsharing.repository.task.TaskRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.dto.task.TaskDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.task.Task;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.ApplicationRepository;
import com.exe.itsharing.repository.resource.ResourceRepository;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.resource.ResourceService;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class TaskService implements DtoMapping<Task, TaskDto> {
    private final TaskRepository taskRepository;
    private final ApplicationRepository applicationRepository;
    private final TradePostService tradePostService;
    private final UserService userService;
    private final ResourceService resourceService;
    private final TradeService tradeService;
    private final SafeUtils safeUtils;
    private final ValidationUtils validationUtils;
    private final TradeRepository tradeRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorageService;
    private final ResourceRepository resourceRepository;

    @Override
    @Transactional
    public TaskDto toDto(Task entity) {
        if (entity == null) {
            return null;
        }

        ResourceDto resourceDto = resourceService.toDto(entity.getResource());

        return TaskDto.builder()
                .id(entity.getId())
                .tradeId(safeUtils.safe(() -> entity.getTrade().getId()))
                .description(entity.getDescription())
                .price(entity.getPrice())
                .deadline(entity.getDeadline())
                .resource(resourceDto)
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
        Resource resource = resourceService.findById(safeUtils.safe(() -> dto.getResource().getId()));

        return Task.builder()
                .id(dto.getId())
                .trade(trade)
                .description(dto.getDescription())
                .price(dto.getPrice())
                .deadline(dto.getDeadline())
                .resource(resource)
                .approved(dto.getApproved())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public Task findById(Long id) {
        return validationUtils.checkExists(id, taskRepository, "Khong tim thay task voi id: " + id);
    }


    @Transactional
    public void send(Long tradePostId, TaskDto taskDto, String username1, String username2, Principal principal) {
        validationUtils.checkPrincipal(principal);

        try {
            Trade trade = tradeService.createIfYetAndReturn(tradePostId, principal);

            Task task = toEntity(taskDto);
            task.setTrade(trade);
            task.setApproved(null);
            taskRepository.save(task);
        
            tradeService.updateTradeBusinessStep(
                safeUtils.safe(() -> task.getTrade().getTradePost().getId()), 
                TradeBusinessAction.SEND_TASK,
                username1,
                username2,
                principal
            );
        } catch (Exception e) {
            throw new RuntimeException("Loi khi tao task: " + e.getMessage());
        };
    }

    @Transactional
    public void approve(Long taskId, boolean yesOrNo, String username1, String username2, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Task task = validationUtils.checkExists(taskId, taskRepository, "Khong tim thay task voi id: " + taskId);
        validationUtils.checkExists(principal.getName(), userRepository, "Khong tim thay user voi ten: " + principal.getName());

        try {
            if (yesOrNo) {
                task.setApproved(true);
                taskRepository.save(task);
            } else {
                if (task.getResource() != null) {
                    Resource resource = task.getResource();
                    String bucket = resource.getBucket().name();
                    String key = resource.getKey();
                    try {
                        fileStorageService.delete(bucket, key);
                    } catch (Exception ex) {
                        log.warn("Could not delete resource {} from S3: {}", resource.getId(), ex.getMessage());
                    }
                    resourceRepository.delete(resource);
                }
                task.setApproved(false);
                taskRepository.save(task);
            }

            TradePost tradePost = task.getTrade().getTradePost();

            tradeService.updateTradeBusinessStep(
                safeUtils.safe(() -> tradePost.getId()), 
                yesOrNo ? TradeBusinessAction.APPROVE_TASK : TradeBusinessAction.REJECT_TASK,
                username1,
                username2,
                principal
            );
        } catch (Exception e) {
            throw new RuntimeException("Loi khi chap nhan/ tu choi task: " + e.getMessage());
        };
    }

    public List<Task> findByTradePostId(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return taskRepository.findByTrade_TradePost_Id(tradePostId);
    }

    @Transactional
    public List<TaskDto> findTaskDtosByTradePostId(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return taskRepository.findByTrade_TradePost_Id(tradePostId).stream()
                .map(this::toDto)
                .toList();
    }

    public List<Task> findByTrade_Id(Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkExists(tradeId, tradeRepository, "Khong tim thay trade voi id: " + tradeId);
        User user = validationUtils.checkExists(principal.getName(), userRepository, "Khong tim thay user voi ten: " + principal.getName());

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

    public List<TaskDto> findTaskDtosByTradeId(Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return findByTrade_Id(tradeId, principal).stream()
                .map(this::toDto)
                .toList();
    }

    public List<Task> getTasksByTradeId(Long tradeId) {
        return taskRepository.findByTrade_Id(tradeId);
    }

    public List<Task> findAll(Principal principal) {
        validationUtils.checkPrincipal(principal);
        User user = validationUtils.checkExists(principal.getName(), userRepository, "Khong tim thay user voi ten: " + principal.getName());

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

    public List<TaskDto> findAllTaskDtos(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return findAll(principal).stream()
                .map(this::toDto)
                .toList();
    }

    public void update(Long taskId, TaskDto taskDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Task task = validationUtils.checkExists(taskId, taskRepository, "Khong tim thay task voi id: " + taskId);
        User user = validationUtils.checkExists(principal.getName(), userRepository, "Khong tim thay user voi ten: " + principal.getName());

        if (!task.getTrade().getTradePost().getUser().getUsername().equals(user.getUsername())) {
            throw new IllegalStateException("Unauthorized: User is not the owner of the task");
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
