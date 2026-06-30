package com.exe.itsharing.service.message;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.message.ConversationDto;
import com.exe.itsharing.dto.message.MessageDto;
import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.message.ConversationRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ConversationService implements DtoMapping<Conversation, ConversationDto> {
    private final ConversationRepository conversationRepository;
    private final MessageService messageService;

    @Override
    public ConversationDto toDto(Conversation entity) {
        if (entity == null) {
            return null;
        }

        List<MessageDto> messageDtos = entity.getMessage().stream()
            .map(messageService::toDto)
            .toList();
        return ConversationDto.builder()
                .id(entity.getId())
                .name(entity.getName())
                .createdAt(entity.getCreatedAt())
                .message(messageDtos)
                .build();
    }

    @Override
    public Conversation toEntity(ConversationDto dto) {
        if (dto == null) {
            return null;
        }

        return Conversation.builder()
                .id(dto.getId())
                .build();
    }

    public Conversation findById(Long id) {
        return conversationRepository.findById(id).orElse(null);
    }

}
