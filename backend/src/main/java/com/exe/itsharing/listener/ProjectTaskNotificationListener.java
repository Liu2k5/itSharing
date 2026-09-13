package com.exe.itsharing.listener;

import com.exe.itsharing.util.SafeUtils;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.enums.entity.ProjectTaskStatus;
import com.exe.itsharing.event.project.ProjectTaskAssignedEvent;
import com.exe.itsharing.event.project.ProjectTaskDeadlineEvent;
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
            // Listener chạy ở AFTER_COMMIT → dùng giao dịch độc lập
            notificationService.createInNewTransaction(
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
                // Listener chạy ở AFTER_COMMIT → dùng giao dịch độc lập
                notificationService.createInNewTransaction(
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

    /**
     * Công việc dự án QUÁ HẠN / SẮP ĐẾN HẠN → thông báo cho người được giao việc và chủ sở hữu dự án
     * (nội dung trùng sẽ được bỏ qua để job định kỳ không tạo thông báo lặp lại).
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTaskDeadline(ProjectTaskDeadlineEvent event) {
        if (event.projectId() == null || event.taskTitle() == null) {
            return;
        }
        String projectName = safeUtils.orGet(event.projectName(), "");
        String deadline = formatDate(event.endDate());
        String content = event.overdue()
                ? String.format("Công việc \"%s\"%s đã quá hạn (hạn chót %s) và chưa được hoàn thành.",
                        event.taskTitle(), projectName.isBlank() ? "" : " trong dự án " + projectName, deadline)
                : String.format("Công việc \"%s\"%s sắp đến hạn (hạn chót %s). Hãy hoàn thành trước deadline!",
                        event.taskTitle(), projectName.isBlank() ? "" : " trong dự án " + projectName, deadline);

        // Người nhận: người được giao việc + (các) chủ sở hữu dự án
        List<String> recipients = new ArrayList<>();
        if (event.assigneeUsername() != null && !event.assigneeUsername().isBlank()) {
            recipients.add(event.assigneeUsername());
        }
        projectMemberRepository.findByProject_Id(event.projectId()).stream()
                .filter(pm -> Boolean.TRUE.equals(pm.getIsOwner()))
                .map(pm -> safeUtils.safe(() -> pm.getUser().getUsername()))
                .filter(username -> username != null && !recipients.contains(username))
                .forEach(recipients::add);

        for (String username : recipients) {
            // Tránh tạo trùng thông báo mỗi lần job định kỳ chạy
            if (notificationService.existsByUsernameAndContent(username, content)) {
                continue;
            }
            try {
                // Dùng giao dịch độc lập: listener chạy ở AFTER_COMMIT nên REQUIRED sẽ không commit thật
                notificationService.createInNewTransaction(
                        username,
                        content,
                        NotificationUrl.PROJECT_TRACKING.getPath(),
                        String.valueOf(event.projectId()));
                log.info("Đã tạo thông báo công việc dự án #{} {} cho {}",
                        event.taskId(), event.overdue() ? "quá hạn" : "sắp đến hạn", username);
            } catch (Exception ex) {
                // Không để lỗi thông báo ảnh hưởng tới luồng nghiệp vụ
                log.warn("Không tạo được thông báo deadline cho {}: {}", username, ex.getMessage());
            }
        }
    }

    /** Định dạng hạn chót để hiển thị trong nội dung thông báo. */
    private String formatDate(Date date) {
        if (date == null) {
            return "không xác định";
        }
        return new SimpleDateFormat("dd/MM/yyyy HH:mm").format(date);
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
