package com.exe.itsharing.repository.notification;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.exe.itsharing.entity.notification.Notification;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUser_Username(String username);

    /** Thông báo của một người dùng, MỚI NHẤT trước (id tăng dần theo thời điểm tạo). */
    List<Notification> findByUser_UsernameOrderByIdDesc(String username);

    boolean existsByUser_UsernameAndContent(String username, String content);

    @Modifying
    @Query("DELETE FROM Notification n WHERE n.expiresAt IS NOT NULL AND n.expiresAt < :now")
    int deleteExpired(@Param("now") LocalDateTime now);

}
