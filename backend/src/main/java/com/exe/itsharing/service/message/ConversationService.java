package com.exe.itsharing.service.message;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.message.ConversationDto;
import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.entity.message.ConversationParticipant;
import com.exe.itsharing.entity.message.ConversationParticipantId;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.message.ConversationParticipantRepository;
import com.exe.itsharing.repository.message.ConversationRepository;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ConversationService implements DtoMapping<Conversation, ConversationDto> {
    private final ConversationRepository conversationRepository;
    private final ConversationParticipantRepository conversationParticipantRepository;
    private final MessageService messageService;
    private final UserService userService;
    
    @Override
    public ConversationDto toDto(Conversation entity) {
        if (entity == null) {
            return null;
        }

        return ConversationDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    @Override
    public Conversation toEntity(ConversationDto dto) {
        if (dto == null) {
            return null;
        }

        return Conversation.builder()
                .id(dto.getId())
                .name(dto.getName())
                .build();
    }

    public Conversation findById(Long id) {
        return conversationRepository.findById(id).orElse(null);
    }

    /** Lấy tất cả cuộc hội thoại mà user tham gia */
    public List<Conversation> findByParticipant(String username) {
        return conversationParticipantRepository.findByUser_Username(username).stream()
                .map(ConversationParticipant::getConversation)
                .toList();
    }

    /** Tạo cuộc hội thoại mới với danh sách participants */
    public Conversation create(String name, List<User> participants, User creator) {
        Conversation conversation = Conversation.builder()
                .name(name)
                .createdAt(LocalDateTime.now())
                .build();
        conversation = conversationRepository.save(conversation);

        for (User participant : participants) {
            ConversationParticipant cp = ConversationParticipant.builder()
                    .conversationParticipantId(ConversationParticipantId.builder()
                            .conversationId(conversation.getId())
                            .username(participant.getUsername())
                            .build())
                    .conversation(conversation)
                    .user(participant)
                    .isOwner(false)
                    .build();
            conversationParticipantRepository.save(cp);
        }
        // Thêm creator vào danh sách participants
        ConversationParticipant cpCreator = ConversationParticipant.builder()
                .conversationParticipantId(ConversationParticipantId.builder()
                        .conversationId(conversation.getId())
                        .username(creator.getUsername())
                        .build())
                .conversation(conversation)
                .user(creator)
                .isOwner(true)
                .build();
        conversationParticipantRepository.save(cpCreator);

        return conversation;
    }

    /** Thêm tin nhắn vào cuộc hội thoại */
    public Conversation addMessage(Long conversationId, String content, User sender) {
        messageService.createMessage(conversationId, content, sender);
        return conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found: " + conversationId));
    }

    public Conversation updateName(Long id, String newName, Principal principal) {
        Conversation conversation = ValidationUtils.checkNotNull(
                findById(id), "Conversation", id);
        ValidationUtils.checkPrincipal(principal);
        User owner = conversationParticipantRepository.findByConversation_IdAndIsOwner(id, true).stream()
                .map(ConversationParticipant::getUser)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No owner found for conversation: " + id));
        if (!owner.getUsername().equals(principal.getName())) {
            throw new RuntimeException("Only the owner can update the conversation name");
        }
        conversation.setName(newName);
        return conversationRepository.save(conversation);
    }

    public void deleteConversation(Long id, Principal principal) {
        Conversation conversation = ValidationUtils.checkNotNull(
                findById(id), "Conversation", id);
        ValidationUtils.checkPrincipal(principal);
        User owner = conversationParticipantRepository.findByConversation_IdAndIsOwner(id, true).stream()
                .map(ConversationParticipant::getUser)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No owner found for conversation: " + id));
        if (!owner.getUsername().equals(principal.getName())) {
            throw new RuntimeException("Only the owner can delete the conversation");
        }
        // Xóa tất cả participants
        conversationParticipantRepository
                .findByConversation_Id(id)
                .forEach(conversationParticipantRepository::delete);
        // Xóa tất cả messages
        messageService
                .findByConversation_Id(id)
                .forEach(messageService::delete);
        // Xóa cuộc hội thoại
        conversationRepository.delete(conversation);
    }

    public void leaveConversation(Long id, Principal principal) {
        checkConversationId(id);
        checkPrincipal(principal);
        
        ConversationParticipant participant = conversationParticipantRepository
                .findByConversation_IdAndUser_Username(id, principal.getName())
                .orElseThrow(() -> new RuntimeException("User is not a participant of the conversation"));
        
        if (participant.getIsOwner()) {
            throw new RuntimeException("Owner cannot leave the conversation. Please delete the conversation instead.");
        }
        conversationParticipantRepository.delete(participant);
    }

    /** Lấy danh sách participants của cuộc hội thoại */
    public List<String> getParticipants(Long conversationId) {
        return conversationParticipantRepository.findByConversation_Id(conversationId).stream()
                .map(cp -> cp.getUser().getUsername())
                .toList();
    }

    /** Kiểm tra user có phải owner không */
    public boolean isOwner(Long conversationId, String username) {
        return conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, username)
                .map(ConversationParticipant::getIsOwner)
                .orElse(false);
    }

    /** Thêm participant vào cuộc hội thoại (chỉ owner) */
    public void addParticipant(Long conversationId, String username, Principal principal) {
        checkConversationId(conversationId);
        checkPrincipal(principal);
        if (!isOwner(conversationId, principal.getName())) {
            throw new RuntimeException("Only the owner can add participants");
        }
        User user = ValidationUtils.checkNotNull(
                userService.findById(username), "User", username);
        // Kiểm tra đã là participant chưa
        if (conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, username).isPresent()) {
            throw new RuntimeException("User is already a participant");
        }
        Conversation conversation = findById(conversationId);
        ConversationParticipant cp = ConversationParticipant.builder()
                .conversationParticipantId(ConversationParticipantId.builder()
                        .conversationId(conversationId)
                        .username(username)
                        .build())
                .conversation(conversation)
                .user(user)
                .isOwner(false)
                .build();
        conversationParticipantRepository.save(cp);
    }

    /** Xóa participant khỏi cuộc hội thoại (chỉ owner) */
    public void removeParticipant(Long conversationId, String username, Principal principal) {
        checkConversationId(conversationId);
        checkPrincipal(principal);
        if (!isOwner(conversationId, principal.getName())) {
            throw new RuntimeException("Only the owner can remove participants");
        }
        if (isOwner(conversationId, username)) {
            throw new RuntimeException("Cannot remove the owner. Transfer ownership first.");
        }
        ConversationParticipant cp = conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, username)
                .orElseThrow(() -> new RuntimeException("User is not a participant"));
        conversationParticipantRepository.delete(cp);
    }

    /** Chuyển quyền owner cho participant khác (chỉ owner hiện tại) */
    public void updateOwner(Long conversationId, String newOwnerUsername, Principal principal) {
        checkConversationId(conversationId);
        checkPrincipal(principal);
        if (!isOwner(conversationId, principal.getName())) {
            throw new RuntimeException("Only the owner can transfer ownership");
        }
        // Tìm new owner
        ConversationParticipant newOwner = conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, newOwnerUsername)
                .orElseThrow(() -> new RuntimeException("User is not a participant: " + newOwnerUsername));
        // Tìm current owner
        ConversationParticipant currentOwner = conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, principal.getName())
                .orElseThrow(() -> new RuntimeException("Current owner not found"));
        // Đổi quyền
        currentOwner.setIsOwner(false);
        newOwner.setIsOwner(true);
        conversationParticipantRepository.save(currentOwner);
        conversationParticipantRepository.save(newOwner);
    }

    private void checkConversationId(Long id) {
        ValidationUtils.checkExists(
                () -> conversationRepository.existsById(id), "Conversation", id);
    }

    private void checkPrincipal(Principal principal) {
        ValidationUtils.checkPrincipal(principal);
    }

}
