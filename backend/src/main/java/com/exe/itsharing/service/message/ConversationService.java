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
import com.exe.itsharing.repository.complaint.ComplaintRepository;
import com.exe.itsharing.repository.message.ConversationParticipantRepository;
import com.exe.itsharing.repository.message.ConversationRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ConversationService implements DtoMapping<Conversation, ConversationDto> {
    private final ConversationRepository conversationRepository;
    private final ConversationParticipantRepository conversationParticipantRepository;
    private final MessageService messageService;
    private final UserService userService;
    private final UserRepository userRepository;
    private final TradePostRepository tradePostRepository;
    private final ComplaintRepository complaintRepository;
    private final ValidationUtils validationUtils;
    
    @Override
    @Transactional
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
        if (id == null) {
            return null;
        }
        return conversationRepository.findById(id).orElse(null);
    }

    /** Lấy tất cả cuộc hội thoại mà user tham gia */
    public List<Conversation> findByParticipant(String username) {
        if (username == null) {
            return List.of();
        }
        return conversationParticipantRepository.findByUser_Username(username).stream()
                .map(ConversationParticipant::getConversation)
                .toList();
    }

    /** Tạo cuộc hội thoại mới với danh sách participants */
    @Transactional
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
    @Transactional
    public Conversation addMessage(Long conversationId, String content, User sender) {
        messageService.create(conversationId, content, sender);
        return conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Conversation not found: " + conversationId));
    }

    @Transactional
    public Conversation updateName(Long id, String newName, Principal principal) {
        Conversation conversation = validationUtils.checkExists(id, conversationRepository, "Conversation not found");
        validationUtils.checkPrincipal(principal);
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

    @Transactional
    public void delete(Long id, Principal principal) {
        Conversation conversation = validationUtils.checkExists(id, conversationRepository, "Conversation not found");
        validationUtils.checkPrincipal(principal);
        User owner = conversationParticipantRepository.findByConversation_IdAndIsOwner(id, true).stream()
                .map(ConversationParticipant::getUser)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No owner found for conversation: " + id));
        if (!owner.getUsername().equals(principal.getName())) {
            throw new RuntimeException("Only the owner can delete the conversation");
        }

        if (tradePostRepository.existsByConversation_Id(id)) {
            throw new RuntimeException("Cannot delete conversation linked to a trade post");
        }

        if (complaintRepository.existsByConversation_Id(id)) {
            throw new RuntimeException("Cannot delete conversation linked to a complaint");
        }

        try {
            conversationParticipantRepository
                    .findByConversation_Id(id)
                    .forEach(conversationParticipantRepository::delete);
            // Xóa tất cả messages
            messageService
                    .findByConversation_Id(id)
                    .forEach(messageService::delete);
            // Xóa cuộc hội thoại
            conversationRepository.delete(conversation);
        } catch (Exception e) {
            throw new RuntimeException("Error deleting conversation: " + e.getMessage());
        }
        // Xóa tất cả participants
    }

    @Transactional
    public void leave(Long id, Principal principal) {
        validationUtils.checkExists(id, conversationRepository, "Conversation not found");
        validationUtils.checkPrincipal(principal);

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

    /** Kiểm tra user có phải thành viên của cuộc hội thoại không */
    public boolean isParticipant(Long conversationId, String username) {
        return conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, username)
                .isPresent();
    }

    /** Thêm participant vào cuộc hội thoại (chỉ owner) */
    @Transactional
    public void addParticipant(Long conversationId, String username, Principal principal) {
        validationUtils.checkExists(conversationId, conversationRepository, "Conversation not found");
        validationUtils.checkPrincipal(principal);
        if (!isOwner(conversationId, principal.getName())) {
            throw new RuntimeException("Only the owner can add participants");
        }
        User user = validationUtils.checkExists(username, userRepository, "User not found");
        // Kiểm tra đã là participant chưa
        if (conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, username).isPresent()) {
            throw new RuntimeException("User is already a participant");
        }
        Conversation conversation = validationUtils.checkExists(conversationId, conversationRepository, "Conversation not found");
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
    @Transactional
    public void removeParticipant(Long conversationId, String username, Principal principal) {
        validationUtils.checkExists(conversationId, conversationRepository, "Conversation not found");
        validationUtils.checkPrincipal(principal);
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
    @Transactional
    public void updateOwner(Long conversationId, String newOwnerUsername, Principal principal) {
        validationUtils.checkExists(conversationId, conversationRepository, "Conversation not found");
        validationUtils.checkPrincipal(principal);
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

    public List<ConversationDto> getMyConversations(Principal principal) {
        return findByParticipant(principal.getName()).stream()
                .map(this::toDto)
                .toList();
    }

}
