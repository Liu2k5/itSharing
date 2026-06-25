package com.exe.itsharing.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.service.project.ProjectService;
import com.exe.itsharing.service.project.ProjectTypeService;
import com.exe.itsharing.service.skill.CategoryService;
import com.exe.itsharing.service.skill.SkillService;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.trade.TradePostTypeService;
import com.exe.itsharing.service.trade.TradeTypeService;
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
    private final TradePostTypeService tradePostTypeService;
    private final TradeTypeService tradeTypeService;
    private final CategoryService categoryService;
    private final SkillService skillService;
    private final ProjectTypeService projectTypeService;
    private final ProjectService projectService;
    private final TradePostService tradePostService;

    @Override
    public void run(String... args) throws Exception {
        roleService.init();
        userService.init();
        notificationService.init();
        permissionService.init();
        rolePermissionService.init();
        tradePostTypeService.init();
        tradeTypeService.init();
        categoryService.init();
        skillService.init();
        projectTypeService.init();
        projectService.init();
        tradePostService.init();
    }
}
