package com.exe.itsharing.config;

import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.exe.itsharing.service.membership.MembershipOrderService;
import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.service.project.ProjectTaskService;
import com.exe.itsharing.service.task.TaskService;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
@EnableScheduling
public class TimingTasksConfig {
    private final NotificationService notificationService;
    private final TaskService taskService;
    private final ProjectTaskService projectTaskService;
    private final MembershipOrderService membershipOrderService;
    
    private static final String CRON_EXPRESSION = "0 0 0 * * *"; // Run every day at midnight


    @Scheduled(cron = CRON_EXPRESSION)
    public void deleteExpiredNotifications() {
        notificationService.deleteExpiredNotifications();
    }

    @Scheduled(fixedRate = 3600000) // mỗi giờ
    public void notifyOverdueTasks() {
        taskService.checkOverdueTasks();
    }

    @Scheduled(fixedRate = 3600000) // mỗi giờ
    public void checkUpcomingTasks() {
        taskService.checkUpcomingDeadlineTasks();
    }

    /** Mỗi giờ: thông báo các CÔNG VIỆC DỰ ÁN đã quá hạn (ProjectTask quá endDate). */
    @Scheduled(fixedRate = 3600000)
    public void notifyOverdueProjectTasks() {
        projectTaskService.checkOverdueProjectTasks();
    }

    /** Mỗi giờ: thông báo các CÔNG VIỆC DỰ ÁN sắp đến hạn (trong vòng 24 giờ tới). */
    @Scheduled(fixedRate = 3600000)
    public void checkUpcomingProjectTaskDeadlines() {
        projectTaskService.checkUpcomingProjectTaskDeadlines();
    }

    /**
     * Mỗi giờ: đóng các ĐƠN MUA GÓI còn ở trạng thái chờ thanh toán quá 24 giờ
     * (tránh treo đơn và giữ đúng một đơn PENDING cho mỗi người dùng).
     */
    @Scheduled(fixedRate = 3600000)
    public void expireStaleMembershipOrders() {
        membershipOrderService.expireStaleOrders();
    }
}
