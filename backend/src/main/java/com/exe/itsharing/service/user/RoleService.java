package com.exe.itsharing.service.user;

import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.entity.user.Role;
import com.exe.itsharing.repository.user.RoleRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class RoleService {
    private final RoleRepository roleRepository;

    public void init() {
        roleRepository.saveAll(
            List.of(
                Role.builder().code("MEMBER").name("Thành viên").build(),
                Role.builder().code("MODERATOR").name("Điều hành viên").build(),
                Role.builder().code("ADMIN").name("Quản trị viên").build()
            )
        );
    }

    public Role findByCode(String string) {
        return roleRepository.findByCode(string).orElse(null);
    }

}
