package com.exe.itsharing.listener;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.event.forum.ForumCommentAddedEvent;
import com.exe.itsharing.event.forum.ForumPostCreatedEvent;
import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.util.SafeUtils;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Lắng nghe sự kiện có bình luận / phản hồi mới trên diễn đàn
 * và tạo Notification cho chủ bài đăng hoặc tác giả bình luận được phản hồi.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class ForumNotificationListener {
    private final NotificationService notificationService;
    private final SafeUtils safeUtils;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onCommentAdded(ForumCommentAddedEvent event) {
        if (event.postId() == null
                || event.targetUsername() == null
                || event.targetUsername().equals(event.actorUsername())) {
            return;
        }
        String preview = safeUtils.safe(() -> event.contentPreview(), "");
        String content = event.isReply()
                ? "@" + event.actorUsername() + " đã phản hồi bình luận của bạn: " + preview
                : "@" + event.actorUsername() + " đã bình luận bài viết của bạn: " + preview;
        try {
            // Listener chạy ở AFTER_COMMIT → dùng giao dịch độc lập
            notificationService.createInNewTransaction(
                    event.targetUsername(),
                    content,
                    NotificationUrl.FORUM,
                    String.valueOf(event.postId()));
            log.info("Đã tạo notification cho {} sau bình luận #{} (postId={})",
                    event.targetUsername(), event.commentId(), event.postId());
        } catch (Exception ex) {
            // Không để lỗi thông báo ảnh hưởng tới luồng bình luận
            log.warn("Không tạo được notification cho {}: {}", event.targetUsername(), ex.getMessage());
        }
    }

    /**
     * Thông báo xác nhận cho CHÍNH TÁC GIẢ (chủ bài đăng) ngay sau khi đăng bài diễn đàn thành công,
     * kèm trạng thái kiểm duyệt: đang chờ Moderator duyệt (gói Free) hay đã hiển thị công khai
     * (gói Bạc/Vàng, nhân viên).
     */
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onPostCreated(ForumPostCreatedEvent event) {
        if (event == null || event.postId() == null || event.authorUsername() == null) {
            return;
        }
        String title = safeUtils.orGet(event.postTitle(), "").trim();
        String name = title.isEmpty() ? "bài viết mới" : "\"" + title + "\"";
        String content = event.approved()
                ? "Bài viết " + name + " của bạn đã được đăng và hiển thị công khai."
                : "Bài viết " + name + " của bạn đã được gửi thành công và đang chờ Moderator duyệt.";
        try {
            // Listener chạy ở AFTER_COMMIT → dùng giao dịch độc lập
            notificationService.createInNewTransaction(
                    event.authorUsername(),
                    content,
                    NotificationUrl.FORUM,
                    String.valueOf(event.postId()));
            log.info("Đã tạo notification xác nhận đăng bài cho {} (forumPostId={})",
                    event.authorUsername(), event.postId());
        } catch (Exception ex) {
            // Không để lỗi thông báo ảnh hưởng tới luồng đăng bài
            log.warn("Không tạo được notification cho {}: {}", event.authorUsername(), ex.getMessage());
        }
    }
}
