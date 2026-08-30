package com.exe.itsharing.dto.message;

import java.time.LocalDateTime;

/**
 * Payload message trao đổi qua WebSocket.
 * type: CHAT | TYPING | JOIN | LEAVE
 */
public record ChatMessage(
    String type,
    Long id,
    Long conversationId,
    String username,
    String content,
    LocalDateTime createdAt
) {
}
