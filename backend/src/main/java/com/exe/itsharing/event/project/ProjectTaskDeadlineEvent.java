package com.exe.itsharing.event.project;

import java.util.Date;

/**
 * Sự kiện phát ra khi một ProjectTask (công việc dự án) QUÁ HẠN (overdue = true)
 * hoặc SẮP ĐẾN HẠN (overdue = false) — dùng cho job định kỳ quét deadline và nhắc việc.
 *
 * @param projectId        id dự án chứa công việc (dùng làm relatedId cho thông báo)
 * @param taskId           id công việc
 * @param taskTitle        tiêu đề công việc
 * @param projectName      tên dự án (hiển thị trong nội dung thông báo)
 * @param assigneeUsername người được giao việc (có thể null)
 * @param endDate          hạn chót của công việc
 * @param overdue          true = quá hạn, false = sắp đến hạn
 */
public record ProjectTaskDeadlineEvent(
        Long projectId,
        Long taskId,
        String taskTitle,
        String projectName,
        String assigneeUsername,
        Date endDate,
        boolean overdue
) {
}
