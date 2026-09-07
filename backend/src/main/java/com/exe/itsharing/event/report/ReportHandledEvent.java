package com.exe.itsharing.event.report;

/**
 * Phát ra khi Moderator/Admin xử lý xong một báo cáo
 * (resolved=true: chấp nhận, resolved=false: từ chối).
 * Listener sẽ tạo Notification thông báo kết quả cho người gửi báo cáo.
 */
public record ReportHandledEvent(
    Long reportId,
    String reporterUsername,
    boolean resolved
) {
}
