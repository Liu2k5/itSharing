package com.exe.itsharing.entity.message;

import jakarta.persistence.Embeddable;

@Embeddable
public class ConversationParticipantId {
    private Long conversationId;
    private String username;
}
