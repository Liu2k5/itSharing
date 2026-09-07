package com.exe.itsharing.event.forum;

/**
 * Phát ra khi có bình luận mới hoặc phản hồi bình luận trên diễn đàn.
 * Listener dựa vào sự kiện này để tạo Notification cho người nhận.
 *
 * @param targetUsername Người nhận thông báo: chủ bài đăng (bình luận gốc)
 *                       hoặc tác giả bình luận được phản hồi (khi isReply=true).
 * @param isReply        true nếu đây là phản hồi cho một bình luận, false nếu là bình luận gốc.
 */
public record ForumCommentAddedEvent(
    Long postId,
    Long commentId,
    String actorUsername,
    String targetUsername,
    String contentPreview,
    boolean isReply
) {
}
