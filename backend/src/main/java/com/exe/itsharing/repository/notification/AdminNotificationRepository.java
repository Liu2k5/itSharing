package com.exe.itsharing.repository.notification;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.notification.AdminNotification;

public interface AdminNotificationRepository extends JpaRepository<AdminNotification, Long> {
    List<AdminNotification> findTop20ByOrderByCreatedAtDescIdDesc();
}
