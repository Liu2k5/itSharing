package com.exe.itsharing.dto.notification;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Builder
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class AdminNotificationDto {
    private Long id;
    private String title;
    private String content;
    private String link;
    private String createdByUsername;
    private LocalDateTime createdAt;
}
