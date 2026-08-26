package com.exe.itsharing.config;

import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.service.task.TaskService;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
@EnableScheduling
public class TimingTasksConfig {
    private final NotificationService notificationService;
    private final TaskService taskService;
    
    private static final String CRON_EXPRESSION = "0 0 0 * * *"; // Run every day at midnight


    @Scheduled(cron = CRON_EXPRESSION)
    public void deleteExpiredNotifications() {
        notificationService.deleteExpiredNotifications();
    }

    @Scheduled(fixedRate = 3600000) // mỗi giờ
    public void markOverdueTasks() {
        taskService.checkOverdueTasks();
    }

    @Scheduled(fixedRate = 3600000) // mỗi giờ
    public void checkUpcomingTasks() {
        taskService.checkUpcomingDeadlineTasks();
    }
}
