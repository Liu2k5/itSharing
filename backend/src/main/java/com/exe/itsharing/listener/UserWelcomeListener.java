package com.exe.itsharing.listener;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.event.user.UserRegisteredEvent;
import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.util.SafeUtils;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Lắng nghe sự kiện ĐĂNG KÝ THÀNH CÔNG và tạo thông báo CHÀO MỪNG cho tài khoản mới.
 *
 * <p>Chạy ở pha {@code AFTER_COMMIT} ⇒ chỉ tạo thông báo khi giao dịch đăng ký đã commit thật
 * (nếu đăng ký thất bại/rollback thì không có thông báo rác). Vì vậy phải dùng
 * {@code createInNewTransaction} (REQUIRES_NEW) — xem giải thích trong {@code NotificationService}.
 *
 * <p>{@code relatedId} để null: {@code NotificationUrl.HOME} = "/" nên bấm vào thông báo sẽ mở
 * trang chủ. Nếu truyền relatedId, frontend sẽ hiểu nhầm là id bài đăng và trỏ tới
 * {@code /trade-post/detail?id=...}.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class UserWelcomeListener {
    private final NotificationService notificationService;
    private final SafeUtils safeUtils;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onUserRegistered(UserRegisteredEvent event) {
        if (event == null || event.username() == null || event.username().isBlank()) {
            return;
        }
        String fullname = safeUtils.orGet(event.fullname(), "").trim();
        String content = "🎉 Chào mừng " + (fullname.isBlank() ? event.username() : fullname)
                + " đến với ITSharing! Hãy xác thực email để kích hoạt tài khoản, "
                + "sau đó bạn có thể đăng bài, tham gia diễn đàn và nâng cấp gói thành viên.";
        try {
            notificationService.createInNewTransaction(
                    event.username(),
                    content,
                    NotificationUrl.HOME.getPath(),
                    null);
            log.info("Đã tạo thông báo chào mừng cho tài khoản mới {}", event.username());
        } catch (Exception ex) {
            // Không để lỗi thông báo ảnh hưởng tới luồng đăng ký
            log.warn("Không tạo được thông báo chào mừng cho {}: {}", event.username(), ex.getMessage());
        }
    }
}
