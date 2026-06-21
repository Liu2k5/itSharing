package com.exe.itsharing.service.user;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.user.Role;
import com.exe.itsharing.enums.RoleEnum;
import com.exe.itsharing.interfaces.EnumFit;
import com.exe.itsharing.repository.user.RoleRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RoleService implements EnumFit<Role, RoleEnum> {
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
        return roleRepository.findByCode(roleEnum.name()).orElse(null);
    }

}
