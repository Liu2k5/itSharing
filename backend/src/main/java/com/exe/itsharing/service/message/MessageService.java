package com.exe.itsharing.service.message;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.message.MessageDto;
import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.entity.message.Message;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.entity.ReportContentType;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.message.ConversationRepository;
import com.exe.itsharing.repository.message.MessageRepository;
import com.exe.itsharing.service.sanction.SanctionService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.SafeUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MessageService implements DtoMapping<Message, MessageDto> {
    private final MessageRepository messageRepository;
    private final ConversationRepository conversationRepository;
    private final UserService userService;
    private final SafeUtils safeUtils;
    private final SanctionService sanctionService;

    @Override
    @Transactional
    public MessageDto toDto(Message entity) {
        if (entity == null) {
            return null;
        }
        return MessageDto.builder()
                .id(entity.getId())
                .conversationId(safeUtils.safe(() -> entity.getConversation().getId()))
                .username(safeUtils.safe(() -> entity.getUser().getUsername()))
                .content(safeUtils.safe(() -> entity.getContent()))
                .createdAt(entity.getCreatedAt())
                .build();
    }

    @Override
    public Message toEntity(MessageDto dto) {
        if (dto == null) {
            return null;
        }

        User user = userService.findById(dto.getUsername());
        Conversation conversation = dto.getConversationId() != null
                ? conversationRepository.findById(dto.getConversationId()).orElse(null)
                : null;
        return Message.builder()
                .id(dto.getId())
                .conversation(conversation)
                .user(user)
                .content(dto.getContent())
                .build();
    }

    public List<Message> findByConversation_Id(Long id) {
        return messageRepository.findByConversation_Id(id);
    }

    /** Lấy messages phân trang, sắp xếp mới nhất trước */
    public Page<Message> findByConversation_IdPaginated(Long conversationId, int page, int size) {
        Long totalMessages = messageRepository.countByConversation_Id(conversationId);
        int totalPages = (int) Math.ceil((double) totalMessages / size);
        if (totalPages == 0) {
            return Page.empty();
        }
        List<Message> messages = messageRepository.findByConversation_Id(conversationId, PageRequest.of(totalPages - 1 - page, size)).getContent();
        return new PageImpl<>(messages, PageRequest.of(page, size), totalMessages);
    }

    /** Tạo và lưu message mới */
    @Transactional
    public Message create(Long conversationId, String content, User sender) {
        // Người dùng bị cấm gửi tin nhắn / khóa / vô hiệu hóa không thể gửi
        sanctionService.ensureAllowed(sender.getUsername(), ReportContentType.MESSAGE);
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy cuộc trò chuyện: " + conversationId));
        Message message = Message.builder()
                .conversation(conversation)
                .user(sender)
                .content(content)
                .createdAt(LocalDateTime.now())
                .build();
        return messageRepository.save(message);
    }

    @Transactional
    public void delete(Message message) {
        messageRepository.delete(message);
    }

    public Page<MessageDto> getConversationMessages(Long id, int page, int size) {
        return findByConversation_IdPaginated(id, page, size)
                .map(this::toDto);
    }
}
