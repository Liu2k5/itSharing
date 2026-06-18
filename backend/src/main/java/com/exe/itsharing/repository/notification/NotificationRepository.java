package com.exe.itsharing.repository.notification;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.notification.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

}
