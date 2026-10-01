package com.exe.itsharing.event.forum;

/**
 * Phát ra khi một bài viết diễn đàn được tạo thành công.
 * Listener dựa vào sự kiện này để gửi Notification xác nhận cho CHÍNH tác giả (chủ bài đăng),
 * cho biết bài viết đang chờ Moderator duyệt hay đã được hiển thị ngay.
 *
 * @param postId         id bài viết vừa tạo (dùng làm {@code relatedId} để điều hướng).
 * @param authorUsername tác giả = chủ bài đăng (người nhận thông báo).
 * @param postTitle      tiêu đề bài viết (đưa vào nội dung thông báo).
 * @param approved       true nếu bài được DUYỆT TỰ ĐỘNG (gói Bạc/Vàng, nhân viên);
 *                       false nếu bài đang chờ Moderator duyệt (gói Free).
 */
public record ForumPostCreatedEvent(
    Long postId,
    String authorUsername,
    String postTitle,
    boolean approved
) {
}
