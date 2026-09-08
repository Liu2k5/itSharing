package com.exe.itsharing.listener;

import com.exe.itsharing.util.SafeUtils;
import java.util.List;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.enums.entity.ProjectTaskStatus;
import com.exe.itsharing.event.project.ProjectTaskAssignedEvent;
import com.exe.itsharing.event.project.ProjectTaskStatusChangedEvent;
import com.exe.itsharing.repository.project.ProjectMemberRepository;
import com.exe.itsharing.service.notification.NotificationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Lắng nghe các sự kiện quản lý công việc dự án (giao việc, đổi trạng thái)
 * và tạo Notification cho người được giao / chủ sở hữu dự án.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class ProjectTaskNotificationListener {

    private final SafeUtils safeUtils;
    private final NotificationService notificationService;
    private final ProjectMemberRepository projectMemberRepository;

    /** Công việc mới được giao cho một người dùng (tạo task hoặc đổi assignee). */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskAssigned(ProjectTaskAssignedEvent event) {
        if (event.assigneeUsername() == null
                || event.assigneeUsername().equals(event.actorUsername())
                || event.taskTitle() == null) {
            return;
        }
        String content = "Bạn được giao công việc \"" + event.taskTitle() + "\""
                + (event.projectName() == null || event.projectName().isBlank()
                        ? "" : " trong dự án " + event.projectName());
        try {
            notificationService.create(
                    event.assigneeUsername(),
                    content,
                    NotificationUrl.PROJECT_TRACKING.getPath(),
                    safeUtils.safe(() -> String.valueOf(event.projectId()), null));
            log.info("Đã tạo notification giao việc cho {} (task #{})", event.assigneeUsername(), event.taskId());
        } catch (Exception ex) {
            // Không để lỗi thông báo ảnh hưởng tới luồng quản lý công việc
            log.warn("Không tạo được notification cho {}: {}", event.assigneeUsername(), ex.getMessage());
        }
    }

    /** Người được giao cập nhật trạng thái công việc → thông báo cho chủ sở hữu dự án. */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskStatusChanged(ProjectTaskStatusChangedEvent event) {
        if (event.projectId() == null || event.taskTitle() == null || event.actorUsername() == null) {
            return;
        }
        List<String> owners = projectMemberRepository.findByProject_Id(event.projectId()).stream()
                .filter(pm -> Boolean.TRUE.equals(pm.getIsOwner()))
                .map(pm -> pm.getUser().getUsername())
                .distinct()
                .filter(username -> !username.equals(event.actorUsername()))
                .toList();
        String projectName = safeUtils.orGet(event.projectName(), "");
        String content = "@" + event.actorUsername() + " đã chuyển công việc \""
                + event.taskTitle() + "\" sang trạng thái " + labelStatus(event.newStatus())
                + (projectName.isBlank() ? "" : " (" + projectName + ")");
        for (String owner : owners) {
            try {
                notificationService.create(
                        owner,
                        content,
                        NotificationUrl.PROJECT_TRACKING.getPath(),
                        safeUtils.safe(() -> String.valueOf(event.projectId()), null));
                log.info("Đã tạo notification đổi trạng thái task #{} cho {}", event.taskId(), owner);
            } catch (Exception ex) {
                log.warn("Không tạo được notification cho {}: {}", owner, ex.getMessage());
            }
        }
    }

    private String labelStatus(ProjectTaskStatus status) {
        if (status == null) {
            return "";
        }
        return switch (status) {
            case TODO -> "Chưa bắt đầu";
            case PROCESSING -> "Đang thực hiện";
            case CANCELLED -> "Đã hủy";
            case DONE -> "Hoàn thành";
        };
    }
}
