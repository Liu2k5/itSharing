package com.exe.itsharing.service.message;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.message.MessageDto;
import com.exe.itsharing.entity.message.Message;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.message.MessageRepository;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class MessageService implements DtoMapping<Message, MessageDto> {
    private final MessageRepository messageRepository;
    private final UserService userService;
    private final Utils utils;

    @Override
    public MessageDto toDto(Message entity) {
        if (entity == null) {
            return null;
        }
        return MessageDto.builder()
                .id(entity.getId())
                .username(entity.getUser().getUsername())
                .content(entity.getContent())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    @Override
    public Message toEntity(MessageDto dto) {
        if (dto == null) {
            return null;
        }

        User user = userService.findById(dto.getUsername());
        return Message.builder()
                .id(dto.getId())
                .content(dto.getContent())
                .user(user)
                .build();
    }

}
