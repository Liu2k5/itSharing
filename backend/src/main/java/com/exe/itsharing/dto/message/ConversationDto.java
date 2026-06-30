package com.exe.itsharing.dto.message;

import java.time.LocalDateTime;
import java.util.List;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class ConversationDto {
    private Long id;
    private String name;
    private LocalDateTime createdAt;
    private List<MessageDto> message;
}
