package com.exe.itsharing.listener;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.event.trade.TradePostModeratedEvent;
import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.util.SafeUtils;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Lắng nghe sự kiện Moderator duyệt / từ chối bài đăng trao đổi
 * và tạo Notification cho tác giả bài đăng.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class TradePostModerationListener {
    private final SafeUtils safeUtils;
    private final NotificationService notificationService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onTradePostModerated(TradePostModeratedEvent event) {
        if (event.postId() == null || event.authorUsername() == null) {
            return;
        }
        String content = event.approved()
                ? "Bài đăng của bạn đã được duyệt và hiển thị công khai."
                : "Bài đăng của bạn đã bị từ chối và không hiển thị công khai.";
        String title =  safeUtils.orGet(event.postTitle(), "");
        if (!title.isBlank()) {
            content += " (\"" + title + "\")";
        }
        try {
            // Listener chạy ở AFTER_COMMIT → phải dùng giao dịch độc lập mới commit được thông báo
            notificationService.createInNewTransaction(
                    event.authorUsername(),
                    content,
                    NotificationUrl.TRADE_POST.getPath(),
                    safeUtils.safe(() -> String.valueOf(event.postId()), null));
            log.info("Đã tạo notification cho {} sau khi {} bài đăng #{}",
                    event.authorUsername(), event.approved() ? "duyệt" : "từ chối", event.postId());
        } catch (Exception ex) {
            // Không để lỗi thông báo ảnh hưởng tới luồng kiểm duyệt
            log.warn("Không tạo được notification cho {}: {}", event.authorUsername(), ex.getMessage());
        }
    }
}
