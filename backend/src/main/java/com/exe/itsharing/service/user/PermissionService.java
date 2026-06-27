package com.exe.itsharing.service.user;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.user.PermissionDto;
import com.exe.itsharing.entity.user.Permission;
import com.exe.itsharing.enums.entity.PermissionEnum;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.interfaces.EnumFit;
import com.exe.itsharing.repository.user.PermissionRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class PermissionService implements EnumFit<Permission, PermissionEnum>, DtoMapping<Permission, PermissionDto> {
    private final PermissionRepository permissionRepository;

    @Override
    public Permission get(PermissionEnum permissionEnum) {
        return permissionRepository.findByCode(permissionEnum.name()).orElse(null);
    }

    public void init() {
        if (permissionRepository.count() == 0) {
            for (PermissionEnum permissionEnum : PermissionEnum.values()) {
                if (permissionRepository.findByCode(permissionEnum.name()).isEmpty()) {
                    permissionRepository.save(Permission.builder()
                            .code(permissionEnum.name())
                            .build());
                }
            }
        }
    }

    @Override
    public PermissionDto toDto(Permission entity) {
        return PermissionDto.builder()
                .id(entity.getId())
                .code(entity.getCode())
                .build();
    }

    @Override
    public Permission toEntity(PermissionDto dto) {
        return Permission.builder()
                .id(dto.getId())
                .code(dto.getCode())
                .build();
    }

}
