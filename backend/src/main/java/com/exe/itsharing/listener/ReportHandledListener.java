package com.exe.itsharing.listener;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.event.report.ReportHandledEvent;
import com.exe.itsharing.service.notification.NotificationService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Lắng nghe sự kiện Moderator/Admin xử lý báo cáo
 * và tạo Notification thông báo kết quả cho người gửi báo cáo.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class ReportHandledListener {

    private final NotificationService notificationService;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onReportHandled(ReportHandledEvent event) {
        if (event.reporterUsername() == null) {
            return;
        }
        String content = event.resolved()
                ? "Báo cáo #" + event.reportId() + " của bạn đã được xử lý. Cảm ơn bạn đã đóng góp cho cộng đồng."
                : "Báo cáo #" + event.reportId() + " của bạn đã bị từ chối (không đủ căn cứ vi phạm).";
        try {
            // Listener chạy ở AFTER_COMMIT → dùng giao dịch độc lập
            notificationService.createInNewTransaction(
                    event.reporterUsername(),
                    content,
                    NotificationUrl.HOME.getPath(),
                    null);
            log.info("Đã tạo notification cho {} sau khi xử lý báo cáo #{} (resolved={})",
                    event.reporterUsername(), event.reportId(), event.resolved());
        } catch (Exception ex) {
            // Không để lỗi thông báo ảnh hưởng tới luồng xử lý báo cáo
            log.warn("Không tạo được notification cho {}: {}", event.reporterUsername(), ex.getMessage());
        }
    }
}
