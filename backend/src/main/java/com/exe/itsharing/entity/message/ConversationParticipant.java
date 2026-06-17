package com.exe.itsharing.entity.message;

import com.exe.itsharing.entity.user.User;

import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import lombok.Builder;
import lombok.Data;

@Entity
@Data
@Builder
public class ConversationParticipant {
    @EmbeddedId
    private ConversationParticipantId conversationParticipantId;

    @ManyToOne
    @MapsId("conversationId")
    @JoinColumn(name = "conversation_id")
    private Conversation conversation;

    @ManyToOne
    @MapsId("username")
    @JoinColumn(name = "username")
    private User user;

    private Boolean isOwner;
}
