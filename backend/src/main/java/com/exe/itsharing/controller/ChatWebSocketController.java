package com.exe.itsharing.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import com.exe.itsharing.dto.message.ChatMessage;
import com.exe.itsharing.entity.message.Message;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.service.message.ConversationService;
import com.exe.itsharing.service.message.MessageService;
import com.exe.itsharing.service.user.UserService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Xử lý message WebSocket (STOMP) cho tính năng Trò chuyện.
 * Client gửi tới /app/chat.send, server lưu + broadcast về /topic/conversation.{id}.
 */
@Controller
@RequiredArgsConstructor
@Slf4j
public class ChatWebSocketController {
    private final SimpMessagingTemplate simpMessagingTemplate;
    private final MessageService messageService;
    private final ConversationService conversationService;
    private final UserService userService;

    /** Gửi tin nhắn: lưu vào DB rồi broadcast cho tất cả người trong cuộc hội thoại. */
    @MessageMapping("/chat.send")
    public void sendMessage(ChatMessage chat) {
        Long convId = chat.conversationId();
        String username = chat.username();
        if (convId == null || username == null) {
            log.warn("Chat.send thiếu thông tin: {}", chat);
            return;
        }
        // Chỉ thành viên của hội thoại mới được gửi
        if (!conversationService.isParticipant(convId, username)) {
            log.warn("User {} không phải thành viên hội thoại {}", username, convId);
            return;
        }
        User sender = userService.findById(username);
        if (sender == null) {
            log.warn("User không tồn tại: {}", username);
            return;
        }
        Message saved = messageService.create(convId, chat.content(), sender);
        ChatMessage out = new ChatMessage(
                "CHAT",
                saved.getId(),
                convId,
                saved.getUser().getUsername(),
                saved.getContent(),
                saved.getCreatedAt());
        simpMessagingTemplate.convertAndSend("/topic/conversation." + convId, out);
    }

    /** Thông báo "đang gõ..." — chỉ broadcast, không lưu DB. */
    @MessageMapping("/chat.typing")
    public void typing(ChatMessage chat) {
        if (chat.conversationId() == null || chat.username() == null) {
            return;
        }
        ChatMessage out = new ChatMessage(
                "TYPING", null, chat.conversationId(), chat.username(), null, null);
        simpMessagingTemplate.convertAndSend("/topic/conversation." + chat.conversationId(), out);
    }
}
