package com.exe.itsharing.repository.message;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.message.ConversationParticipant;
import com.exe.itsharing.entity.message.ConversationParticipantId;

public interface ConversationParticipantRepository extends JpaRepository<ConversationParticipant, ConversationParticipantId> {

    List<ConversationParticipant> findByUser_Username(String username);

    Optional<ConversationParticipant> findByConversation_IdAndIsOwner(Long id, Boolean isOwner);

    List<ConversationParticipant> findByConversation_Id(Long id);

    Optional<ConversationParticipant> findByConversation_IdAndUser_Username(Long conversationId, String username);
}
