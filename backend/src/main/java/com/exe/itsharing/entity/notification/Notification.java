package com.exe.itsharing.entity.notification;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.NotificationUrl;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Notification implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "username")
    private User user;

    @Enumerated(EnumType.STRING)
    private NotificationUrl url;

    /**
     * Nội dung thông báo — thường nhúng TIÊU ĐỀ bài đăng (tối đa 256 ký tự) kèm câu mô tả,
     * nên phải rộng hơn mức mặc định 255 để không bị lỗi "value too long".
     */
    @Column(length = 1000)
    private String content;

    private String relatedId;

    private Boolean isRead;
    
    private LocalDateTime createdAt;

    private LocalDateTime expiresAt;
}
