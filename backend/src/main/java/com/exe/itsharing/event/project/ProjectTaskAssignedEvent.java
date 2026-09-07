package com.exe.itsharing.event.project;

/**
 * Phát ra khi một công việc (ProjectTask) được giao cho người dùng
 * (tạo mới có assignee hoặc đổi người được giao).
 * Listener tạo Notification cho người được giao công việc.
 */
public record ProjectTaskAssignedEvent(
    Long projectId,
    Long taskId,
    String assigneeUsername,
    String actorUsername,
    String taskTitle,
    String projectName
) {
}
