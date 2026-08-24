package com.exe.itsharing.dto.notification;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class NotificationDto {
    private Long id;
    private String username;
    private String content;
    private String relatedId;
    private String url;
    private Boolean isRead;
    private LocalDateTime createdAt;
    private LocalDateTime expriresAt;
}
