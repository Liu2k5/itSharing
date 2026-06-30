package com.exe.itsharing.dto.message;

import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class MessageDto {
    private Long id;
    private String username;
    private String content;
    private LocalDateTime createdAt;
}
