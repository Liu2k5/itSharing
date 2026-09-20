package com.exe.itsharing.service.task;

import com.exe.itsharing.repository.task.TaskRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.dto.task.TaskDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.task.Task;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.event.OverdueTaskEvent;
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
    private final TradePostRepository tradePostRepository;
    private final ApplicationEventPublisher applicationEventPublisher;

    /** Số giờ trước deadline để nhắc "sắp đến hạn". */
    private static final long UPCOMING_DEADLINE_HOURS = 24;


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
                .deadline(entity.getDeadline())
                .resource(resourceDto)
                .approved(entity.getApproved())
                .rejectedReason(entity.getRejectedReason())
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
                .deadline(dto.getDeadline())
                .resource(resource)
                .approved(dto.getApproved())
                .rejectedReason(dto.getRejectedReason())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public Task findById(Long id) {
        return validationUtils.checkExists(id, taskRepository, "Khong tim thay task voi id: " + id);
    }


    @Transactional
    public void send(Long tradePostId, Long tradeId, TaskDto taskDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkExists(tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        if (tradeId != null) {
            validationUtils.checkExists(tradeId, tradeRepository, "Không tìm thấy giao dịch: " + tradeId);
        }
        validationUtils.checkNotNull(taskDto, "Công việc không được null");
        validationUtils.checkNotNull(taskDto.getDeadline(), "Deadline không được null");
        validationUtils.checkFutureDate(taskDto.getDeadline(),
                "Hạn chót của công việc phải ở sau thời gian hiện tại.");

        TradeBusinessAction sendTaskAction = TradeBusinessAction.SEND_TASK;
        List<TradeBusinessAction> allowedActions = tradeService.getPermittedActions(tradePostId, tradeId, principal);
        if (!allowedActions.contains(sendTaskAction)) {
            throw new IllegalStateException("Bạn không có quyền gửi công việc cho bài đăng này");
        }

        try {
            Trade trade = tradeService.findById(tradeId);
            if (trade == null) {
                trade = tradeService.createIfYetAndReturn(tradePostId, principal);
            }

            taskDto.setTradeId(trade.getId());
            taskDto.setApproved(null);
            taskDto.setCreatedAt(LocalDateTime.now());
            
            Task task = toEntity(taskDto);
            taskRepository.save(task);
        
            tradeService.updateTradeBusinessStep(
                tradePostId, 
                trade.getId(),
                sendTaskAction,
                principal
            );
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo công việc: " + e.getMessage());
        };
    }

    @Transactional
    public void approve(Long taskId, Long tradeId, boolean yesOrNo, String rejectedReason, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Task task = validationUtils.checkExists(taskId, taskRepository, "Khong tim thay task voi id: " + taskId);
        Trade trade = validationUtils.checkExists(tradeId, tradeRepository, "Không tìm thấy giao dịch: " + tradeId);
        validationUtils.checkNotNull(task.getTrade(), "Không tìm thấy giao dịch for task: " + taskId);
        if (!task.getTrade().getId().equals(trade.getId())) {
            throw new IllegalArgumentException("Giao dịch không thuộc công việc này");
        }

        TradeBusinessAction approveAction = TradeBusinessAction.APPROVE_TASK;
        TradeBusinessAction rejectAction = TradeBusinessAction.REJECT_TASK;
        TradePost tradePost =  validationUtils.checkNotNull(task.getTrade().getTradePost(), "Không tìm thấy bài đăng"); ;
        List<TradeBusinessAction> allowedActions = tradeService.getPermittedActions(tradePost.getId(), tradeId, principal);
        if (!allowedActions.contains(yesOrNo ? approveAction : rejectAction)) {
            throw new RuntimeException("Bạn không có quyền thực hiện hành động này");
        }

        try {
            if (yesOrNo) {
                task.setApproved(true);
                task.setRejectedReason(null);
                taskRepository.save(task);
            } else {
                if (task.getResource() != null) {
                    Resource resource = task.getResource();
                    String bucket = resource.getBucket().getName();
                    String key = resource.getKey();
                    try {
                        fileStorageService.delete(bucket, key);
                    } catch (Exception ex) {
                        log.warn("Could not delete resource {} from S3: {}", resource.getId(), ex.getMessage());
                    }
                    resourceRepository.delete(resource);
                }
                task.setApproved(false);
                task.setRejectedReason(rejectedReason);
                taskRepository.save(task);
            }

            tradeService.updateTradeBusinessStep(
                tradePost.getId(), 
                tradeId,
                yesOrNo ? approveAction : rejectAction,
                principal
            );
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi chấp nhận hoặc từ chối công việc: " + e.getMessage());
        };
    }

    public List<Task> findByTradePostId(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkExists(tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        return taskRepository.findByTrade_TradePost_Id(tradePostId);
    }

    @Transactional
    public List<TaskDto> findTaskDtosByTradePostId(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkExists(tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        return taskRepository.findByTrade_TradePost_Id(tradePostId).stream()
                .map(this::toDto)
                .toList();
    }

    public Task findByTrade_Id(Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkExists(tradeId, tradeRepository, "Khong tim thay trade voi id: " + tradeId);

        return taskRepository.findByTrade_Id(tradeId).orElse(null);
    }

    public TaskDto findTaskDtosByTradeId(Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return toDto(findByTrade_Id(tradeId, principal));
    }

    public List<Task> getTasksByTradeId(Long tradeId) {
        return taskRepository.findByTrade_Id(tradeId).stream().toList();
    }

    public List<Task> findAll(Principal principal) {
        validationUtils.checkPrincipal(principal);
        User user = validationUtils.checkExists(principal.getName(), userRepository, "Khong tim thay user voi ten: " + principal.getName());

        if (user.getRole().contains(Role.ADMIN) || user.getRole().contains(Role.MODERATOR)) {
            return taskRepository.findAll();
        } else if (user.getRole().contains(Role.MEMBER)) {
            return taskRepository.findAll().stream()
            .filter(task -> 
                 validationUtils.isTradePostOwner(task.getTrade().getTradePost(), principal)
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

    @Transactional
    public void update(Long taskId, TaskDto taskDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkNotNull(taskDto, "Task DTO không được null");
        Task task = validationUtils.checkExists(taskId, taskRepository, "Khong tim thay task voi id: " + taskId);
        
        Trade taskTrade = validationUtils.checkNotNull(task.getTrade(), "Không tìm thấy giao dịch for task: " + taskId);
        if (!validationUtils.isTradePostOwner(taskTrade.getTradePost(), principal)) {
            throw new IllegalStateException("Không có quyền thực hiện thao tác này: Bạn không phải chủ sở hữu công việc");
        }

        validationUtils.checkNotNull(taskDto.getDeadline(), "Hạn chót của công việc không được để trống.");
        validationUtils.checkFutureDate(taskDto.getDeadline(),
                "Hạn chót mới của công việc phải ở sau thời gian hiện tại.");

        try {
            task.setId(taskId);
            task.setDeadline(taskDto.getDeadline());
            task.setApproved(null);
            taskRepository.save(task);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật công việc: " + e.getMessage());
        };
    }

    public boolean existsByTrade_Id(Long tradeId) {
        return taskRepository.existsByTrade_Id(tradeId);
    }

    @Transactional
    public void checkOverdueTasks() {
        List<Task> overdueTasks = taskRepository.findByDeadlineBeforeAndBusinessStep(LocalDateTime.now(), TradeBusinessStep.TASK);
        for (Task task : overdueTasks) {
            Trade trade = task.getTrade();
            if (trade == null || trade.getTradePost() == null) {
                continue;
            }
            applicationEventPublisher.publishEvent(new OverdueTaskEvent(
                    trade.getTradePost().getId(),
                    trade.getId(),
                    true
            ));
        }
    }

    @Transactional
    public void checkUpcomingDeadlineTasks() {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime soon = now.plusHours(UPCOMING_DEADLINE_HOURS);
        List<Task> upcomingTasks = taskRepository.findByDeadlineBetweenAndBusinessStep(now, soon, TradeBusinessStep.TASK);
        for (Task task : upcomingTasks) {
            Trade trade = task.getTrade();
            if (trade == null || trade.getTradePost() == null) {
                continue;
            }
            applicationEventPublisher.publishEvent(new OverdueTaskEvent(
                    trade.getTradePost().getId(),
                    trade.getId(),
                    false
            ));
        }
    }
}
