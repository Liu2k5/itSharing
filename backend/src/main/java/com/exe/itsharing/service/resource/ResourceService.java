package com.exe.itsharing.service.resource;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.resource.ResourceRepository;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ResourceService implements DtoMapping<Resource, ResourceDto> {
    private final ResourceRepository resourceRepository;
    private final UserService userService;
        private final Utils utils;

    @Override
    public ResourceDto toDto(Resource entity) {
        if (entity == null) {
            return null;
        }
        return ResourceDto.builder()
                .id(entity.getId())
                .username(utils.safe(() -> entity.getUser().getUsername()))
                .mimeType(entity.getMimeType())
                .url(entity.getUrl())
                .name(entity.getName())
                .size(entity.getSize())
                .createdAt(entity.getCreatedAt())
                .build();
    }

    @Override
    public Resource toEntity(ResourceDto dto) {
        if (dto == null) {
            return null;
        }
        User user = userService.findById(dto.getUsername());
        return Resource.builder()
                .id(dto.getId())
                .user(user)
                .mimeType(utils.safe(() -> dto.getMimeType()))
                .url(dto.getUrl())
                .name(dto.getName())
                .size(dto.getSize())
                .createdAt(dto.getCreatedAt())
                .build();
    }

    public Resource findById(Long resourceId) {
        return resourceRepository.findById(resourceId).orElse(null);
    }



}
