package com.exe.itsharing.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.service.user.PermissionService;
import com.exe.itsharing.service.user.RolePermissionService;
import com.exe.itsharing.service.user.RoleService;
import com.exe.itsharing.service.user.UserService;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class Initialisation implements CommandLineRunner {
    private final RoleService roleService;
    private final UserService userService;
    private final NotificationService notificationService;
    private final PermissionService permissionService;
    private final RolePermissionService rolePermissionService;

    @Override
    public void run(String... args) throws Exception {
        roleService.init();
        userService.init();
        notificationService.init();
        permissionService.init();
        rolePermissionService.init();
    }
}
