package com.exe.itsharing.repository.message;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.message.ConversationParticipant;
import com.exe.itsharing.entity.message.ConversationParticipantId;

public interface ConversationParticipantRepository extends JpaRepository<ConversationParticipant, ConversationParticipantId> {

}
