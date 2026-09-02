package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.message.ConversationDto;
import com.exe.itsharing.dto.message.MessageDto;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.service.message.ConversationService;
import com.exe.itsharing.service.message.MessageService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.CONVERSATION)
public class ConversationController {
    private final ConversationService conversationService;
    private final UserService userService;
    private final MessageService messageService;
    private final ValidationUtils validationUtils;

    /** GET /api/conversation — Danh sách cuộc hội thoại của tôi */
    @GetMapping
    public List<ConversationDto> getMyConversations(Principal principal) {
        return conversationService.getMyConversations(principal);
        
    }

    /** GET /api/conversation/{id}/messages?page=0&size=20 — Messages phân trang (mới nhất trước) */
    @GetMapping("/{id}/messages")
    public Page<MessageDto> getConversationMessages(
            @PathVariable Long id,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Principal principal) {
        validationUtils.checkPrincipal(principal);
        requireParticipant(id, principal);
        return messageService.getConversationMessages(id, page, size);
    }

    /** POST /api/conversation — Tạo cuộc hội thoại mới */
    @PostMapping
    public ConversationDto createConversation(@RequestBody CreateConversationRequest request, Principal principal) {
        validationUtils.checkPrincipal(principal);
        User creator = userService.findById(principal.getName());
        List<User> participants = request.usernames().stream()
                .map(userService::findById)
                .toList();
        return conversationService.toDto(
                conversationService.create(request.name(), participants, creator));
    }

    /** POST /api/conversation/{id}/message — Gửi tin nhắn */
    @PostMapping("/{id}/message")
    public ConversationDto sendMessage(@PathVariable Long id, @RequestBody MessageDto messageDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        requireParticipant(id, principal);
        User sender = userService.findById(principal.getName());
        return conversationService.toDto(
                conversationService.addMessage(id, messageDto.getContent(), sender));
    }

    /** GET /api/conversation/{id}/participants — Danh sách participants */
    @GetMapping("/{id}/participants")
    public List<String> getParticipants(@PathVariable Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        requireParticipant(id, principal);
        return conversationService.getParticipants(id);
    }

    private void requireParticipant(Long conversationId, Principal principal) {
        conversationService.checkParticipant(conversationId, principal);
    }

    @PutMapping("/{id}/name")
    public ConversationDto updateConversationName(@PathVariable Long id, @RequestBody String newName, Principal principal) {
        return conversationService.toDto(conversationService.updateName(id, newName, principal));
    }

    @DeleteMapping("/{id}")
    public void deleteConversation(@PathVariable Long id, Principal principal) {
        conversationService.delete(id, principal);
    }

    @PostMapping("/{id}/leave")
    public void leaveConversation(@PathVariable Long id, Principal principal) {
        conversationService.leave(id, principal);
    }

    @PostMapping("/{id}/participant")
    public void addParticipant(@PathVariable Long id, @RequestBody String username, Principal principal) {
        conversationService.addParticipant(id, username, principal);
    }

    @PutMapping("/{id}/owner")
    public void updateOwner(@PathVariable Long id, @RequestBody String username, Principal principal) {
        conversationService.updateOwner(id, username, principal);
    }

    @DeleteMapping("/{id}/participant/{username}")
    public void removeParticipant(@PathVariable Long id, @PathVariable String username, Principal principal) {
        conversationService.removeParticipant(id, username, principal);
    }
}

/** Request DTO cho tạo cuộc hội thoại */
record CreateConversationRequest(String name, List<String> usernames) {}
