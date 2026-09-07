package com.exe.itsharing.event.project;

import com.exe.itsharing.enums.entity.ProjectTaskStatus;

/**
 * Phát ra khi người được giao công việc cập nhật trạng thái ProjectTask.
 * Listener tạo Notification cho (các) chủ sở hữu của dự án.
 */
public record ProjectTaskStatusChangedEvent(
    Long projectId,
    Long taskId,
    String actorUsername,
    String taskTitle,
    String projectName,
    ProjectTaskStatus newStatus
) {
}
