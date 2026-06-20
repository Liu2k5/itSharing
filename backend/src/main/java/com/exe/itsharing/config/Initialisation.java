package com.exe.itsharing.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.exe.itsharing.service.user.RoleService;
import com.exe.itsharing.service.user.UserService;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class Initialisation implements CommandLineRunner {
    private final RoleService roleService;
    private final UserService userService;

    @Override
    public void run(String... args) throws Exception {
        roleService.init();
        userService.init();
    }
}
