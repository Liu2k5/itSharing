package com.exe.itsharing.service.user;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.user.RoleDto;
import com.exe.itsharing.entity.user.Role;
import com.exe.itsharing.enums.entity.RoleEnum;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.interfaces.EnumFit;
import com.exe.itsharing.repository.user.RoleRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RoleService implements EnumFit<Role, RoleEnum>, DtoMapping<Role, RoleDto> {
    private final RoleRepository roleRepository;

    public void init() {
        if (roleRepository.count() == 0) {
            roleRepository.saveAll(
                List.of(
                    Role.builder().code(RoleEnum.MEMBER.name()).name("Thành viên").build(),
                    Role.builder().code(RoleEnum.MODERATOR.name()).name("Điều hành viên").build(),
                    Role.builder().code(RoleEnum.ADMIN.name()).name("Quản trị viên").build()
                )
            );
        }
    }

    @Override
    public Role get(RoleEnum roleEnum) {
        return get(roleEnum.name());
    }

    public Role get(String code) {
        return roleRepository.findByCode(code).orElse(null);
    }

    @Override
    public RoleDto toDto(Role entity) {
        if (entity == null) {
            return null;
        }
        return RoleDto.builder()
                .id(entity.getId())
                .code(entity.getCode())
                .name(entity.getName())
                .build();
    }

    @Override
    public Role toEntity(RoleDto dto) {
        if (dto == null) {
            return null;
        }
        return Role.builder()
                .id(dto.getId())
                .code(dto.getCode())
                .name(dto.getName())
                .build();
    }

}
