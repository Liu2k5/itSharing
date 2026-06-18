package com.exe.itsharing.repository.message;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.message.Conversation;

public interface ConversationRepository extends JpaRepository<Conversation, Long> {

}
