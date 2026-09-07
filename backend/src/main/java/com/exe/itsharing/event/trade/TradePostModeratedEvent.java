package com.exe.itsharing.event.trade;

/**
 * Phát ra khi Moderator duyệt (approved=true) hoặc từ chối (approved=false)
 * một bài đăng trao đổi. Listener sẽ tạo Notification cho tác giả bài đăng.
 */
public record TradePostModeratedEvent(
    Long postId,
    String authorUsername,
    String postTitle,
    boolean approved
) {
}
