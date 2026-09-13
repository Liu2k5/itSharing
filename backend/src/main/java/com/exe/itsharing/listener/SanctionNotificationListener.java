package com.exe.itsharing.listener;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.enums.entity.SanctionType;
import com.exe.itsharing.event.sanction.SanctionChangedEvent;
import com.exe.itsharing.service.notification.NotificationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Lắng nghe sự kiện áp dụng / gỡ bỏ hình thức xử phạt
 * và tạo Notification cho người dùng bị xử phạt.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class SanctionNotificationListener {

    private final NotificationService notificationService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onSanctionChanged(SanctionChangedEvent event) {
        if (event.targetUsername() == null || event.type() == null) {
            return;
        }
        String typeLabel = label(event.type());
        String content;
        if (event.revoked()) {
            content = "Hình thức xử phạt (" + typeLabel + ") của bạn đã được gỡ bỏ.";
        } else {
            content = "Tài khoản của bạn đã bị áp dụng hình thức xử phạt: " + typeLabel
                    + (event.reason() == null || event.reason().isBlank() ? "" : " (" + event.reason() + ")")
                    + ". Nếu bạn cho rằng có sai sót, vui lòng liên hệ quản trị viên.";
        }
        try {
            // Listener chạy ở AFTER_COMMIT → dùng giao dịch độc lập
            notificationService.createInNewTransaction(
                    event.targetUsername(),
                    content,
                    NotificationUrl.HOME.getPath(),
                    null);
            log.info("Đã tạo notification cho {} sau khi {} xử phạt #{} ({})",
                    event.targetUsername(), event.revoked() ? "gỡ bỏ" : "áp dụng",
                    event.sanctionId(), event.type());
        } catch (Exception ex) {
            // Không để lỗi thông báo ảnh hưởng tới luồng xử phạt
            log.warn("Không tạo được notification cho {}: {}", event.targetUsername(), ex.getMessage());
        }
    }

    private String label(SanctionType type) {
        return switch (type) {
            case WARNING -> "cảnh cáo";
            case BAN_TRADE_POST -> "cấm đăng bài trao đổi";
            case BAN_MESSAGE -> "cấm gửi tin nhắn";
            case BAN_FORUM_POST -> "cấm đăng bài diễn đàn";
            case BAN_COMMENT -> "cấm bình luận";
            case TEMP_LOCK -> "khóa tạm thời";
            case DISABLE_ACCOUNT -> "vô hiệu hóa tài khoản";
        };
    }
}
