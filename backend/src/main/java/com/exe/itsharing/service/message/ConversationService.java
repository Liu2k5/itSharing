package com.exe.itsharing.service.message;

import java.io.IOException;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.exe.itsharing.dto.message.ConversationDto;
import com.exe.itsharing.dto.message.MessageDto;
import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.entity.message.ConversationParticipant;
import com.exe.itsharing.entity.message.ConversationParticipantId;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.StorageBucket;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.message.ConversationParticipantRepository;
import com.exe.itsharing.repository.message.ConversationRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.service.resource.ResourceService;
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
    private final ResourceService resourceService;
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
        try {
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
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo cuộc trò chuyện: " + e.getMessage(), e);
        }
    }

    /** Thêm tin nhắn vào cuộc hội thoại */
    @Transactional
    public Conversation addMessage(Long conversationId, String content, User sender) {
        try {
            messageService.create(conversationId, content, sender);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi gửi tin nhắn: " + e.getMessage(), e);
        }
        return conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy cuộc trò chuyện: " + conversationId));
    }

    @Transactional
    public Conversation updateName(Long id, String newName, Principal principal) {
        Conversation conversation = validationUtils.checkExists(id, conversationRepository, "Không tìm thấy cuộc trò chuyện");
        validationUtils.checkPrincipal(principal);
        User owner = conversationParticipantRepository.findByConversation_IdAndIsOwner(id, true).stream()
                .map(ConversationParticipant::getUser)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No owner found for conversation: " + id));
        if (!owner.getUsername().equals(principal.getName())) {
            throw new RuntimeException("Chỉ chủ cuộc trò chuyện mới được đổi tên");
        }
        conversation.setName(newName);
        try {
            return conversationRepository.save(conversation);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi đổi tên cuộc trò chuyện: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void delete(Long id, Principal principal) {
        Conversation conversation = validationUtils.checkExists(id, conversationRepository, "Không tìm thấy cuộc trò chuyện");
        validationUtils.checkPrincipal(principal);
        User owner = conversationParticipantRepository.findByConversation_IdAndIsOwner(id, true).stream()
                .map(ConversationParticipant::getUser)
                .findFirst()
                .orElseThrow(() -> new RuntimeException("No owner found for conversation: " + id));
        if (!owner.getUsername().equals(principal.getName())) {
            throw new RuntimeException("Chỉ chủ cuộc trò chuyện mới được xóa");
        }

        if (tradePostRepository.existsByConversation_Id(id)) {
            throw new RuntimeException("Không thể xóa cuộc trò chuyện đang liên kết với bài đăng");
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
            throw new RuntimeException("Lỗi khi xóa cuộc trò chuyện: " + e.getMessage());
        }
        // Xóa tất cả participants
    }

    @Transactional
    public void leave(Long id, Principal principal) {
        validationUtils.checkExists(id, conversationRepository, "Không tìm thấy cuộc trò chuyện");
        validationUtils.checkPrincipal(principal);

        ConversationParticipant participant = conversationParticipantRepository
                .findByConversation_IdAndUser_Username(id, principal.getName())
                .orElseThrow(() -> new RuntimeException("Người dùng không tham gia cuộc trò chuyện này"));
        
        if (participant.getIsOwner()) {
            throw new RuntimeException("Chủ cuộc trò chuyện không thể rời nhóm. Hãy xóa cuộc trò chuyện nếu cần");
        }
        try {
            conversationParticipantRepository.delete(participant);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi rời cuộc trò chuyện: " + e.getMessage(), e);
        }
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

    public void checkParticipant(Long conversationId, Principal principal) {
        validationUtils.checkExists(conversationId, conversationRepository, "Không tìm thấy cuộc trò chuyện: " + conversationId);
        validationUtils.checkPrincipal(principal);
        if (!isParticipant(conversationId, principal.getName())) {
            throw new IllegalArgumentException("Bạn không tham gia cuộc trò chuyện này");
        }
    }

    /** Thêm participant vào cuộc hội thoại (chỉ owner) */
    @Transactional
    public void addParticipant(Long conversationId, String username, Principal principal) {
        validationUtils.checkExists(conversationId, conversationRepository, "Không tìm thấy cuộc trò chuyện");
        validationUtils.checkPrincipal(principal);
        if (!isOwner(conversationId, principal.getName())) {
            throw new RuntimeException("Chỉ chủ cuộc trò chuyện mới được thêm thành viên");
        }
        User user = validationUtils.checkExists(username, userRepository, "Không tìm thấy người dùng");
        // Kiểm tra đã là participant chưa
        if (conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, username).isPresent()) {
            throw new RuntimeException("Người dùng đã là thành viên");
        }
        Conversation conversation = validationUtils.checkExists(conversationId, conversationRepository, "Không tìm thấy cuộc trò chuyện");
        ConversationParticipant cp = ConversationParticipant.builder()
                .conversationParticipantId(ConversationParticipantId.builder()
                        .conversationId(conversationId)
                        .username(username)
                        .build())
                .conversation(conversation)
                .user(user)
                .isOwner(false)
                .build();
        try {
            conversationParticipantRepository.save(cp);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi thêm thành viên vào cuộc trò chuyện: " + e.getMessage(), e);
        }
    }

    /** Xóa participant khỏi cuộc hội thoại (chỉ owner) */
    @Transactional
    public void removeParticipant(Long conversationId, String username, Principal principal) {
        validationUtils.checkExists(conversationId, conversationRepository, "Không tìm thấy cuộc trò chuyện");
        validationUtils.checkPrincipal(principal);
        if (!isOwner(conversationId, principal.getName())) {
            throw new RuntimeException("Chỉ chủ cuộc trò chuyện mới được xóa thành viên");
        }
        if (isOwner(conversationId, username)) {
            throw new RuntimeException("Không thể xóa chủ nhóm. Hãy chuyển quyền sở hữu trước");
        }
        ConversationParticipant cp = conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, username)
                .orElseThrow(() -> new RuntimeException("Người dùng không tham gia cuộc trò chuyện này"));
        try {
            conversationParticipantRepository.delete(cp);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xóa thành viên khỏi cuộc trò chuyện: " + e.getMessage(), e);
        }
    }

    /** Chuyển quyền owner cho participant khác (chỉ owner hiện tại) */
    @Transactional
    public void updateOwner(Long conversationId, String newOwnerUsername, Principal principal) {
        validationUtils.checkExists(conversationId, conversationRepository, "Không tìm thấy cuộc trò chuyện");
        validationUtils.checkPrincipal(principal);
        if (!isOwner(conversationId, principal.getName())) {
            throw new RuntimeException("Chỉ chủ cuộc trò chuyện mới được chuyển quyền sở hữu");
        }
        // Tìm new owner
        ConversationParticipant newOwner = conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, newOwnerUsername)
                .orElseThrow(() -> new RuntimeException("Người dùng không tham gia cuộc trò chuyện này: " + newOwnerUsername));
        // Tìm current owner
        ConversationParticipant currentOwner = conversationParticipantRepository
                .findByConversation_IdAndUser_Username(conversationId, principal.getName())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy chủ cuộc trò chuyện hiện tại"));
        // Đổi quyền
        currentOwner.setIsOwner(false);
        newOwner.setIsOwner(true);
        try {
            conversationParticipantRepository.save(currentOwner);
            conversationParticipantRepository.save(newOwner);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi chuyển quyền sở hữu cuộc trò chuyện: " + e.getMessage(), e);
        }
    }

    public List<ConversationDto> getMyConversations(Principal principal) {
        return findByParticipant(principal.getName()).stream()
                .map(this::toDto)
                .toList();
    }

    // ─── Thao tác hội thoại: kiểm tra tham số + quyền tại service ───

    /** Tạo cuộc trò chuyện mới (người tạo trở thành chủ nhóm). */
    @Transactional
    public Conversation createForPrincipal(String name, List<String> usernames, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkStringNotEmpty(name, "Tên cuộc trò chuyện không được để trống");
        validationUtils.checkNotNull(usernames, "Danh sách thành viên không được để trống");
        User creator = userService.findRequired(principal.getName());
        List<User> participants = usernames.stream()
                .map(userService::findRequired)
                .toList();
        return create(name, participants, creator);
    }

    /** Tin nhắn phân trang của một cuộc trò chuyện (phải là thành viên mới xem được). */
    public Page<MessageDto> getConversationMessages(Long conversationId, int page, int size, Principal principal) {
        checkParticipant(conversationId, principal);
        return messageService.getConversationMessages(conversationId, page, size);
    }

    /** Gửi tin nhắn vào cuộc trò chuyện (phải là thành viên). */
    @Transactional
    public Conversation sendMessage(Long conversationId, String content, Principal principal) {
        checkParticipant(conversationId, principal);
        User sender = userService.findRequired(principal.getName());
        return addMessage(conversationId, content, sender);
    }

    /**
     * Đính kèm tệp vào một tin nhắn trong cuộc trò chuyện (bucket MESSAGE).
     * Kiểm tra thành viên + kiểm tra tệp tại service.
     */
    @Transactional
    public ResourceDto attachResourceToMessage(Long conversationId, Long messageId,
            MultipartFile file, Principal principal) throws IOException {
        validationUtils.checkPrincipal(principal);
        checkParticipant(conversationId, principal);
        Resource resource = resourceService.upload(file, StorageBucket.MESSAGE, principal);
        return messageService.attachResource(conversationId, messageId, resource, principal);
    }

    /** Danh sách participants của cuộc trò chuyện (phải là thành viên mới xem được). */
    public List<String> getParticipants(Long conversationId, Principal principal) {
        checkParticipant(conversationId, principal);
        return getParticipants(conversationId);
    }

}
