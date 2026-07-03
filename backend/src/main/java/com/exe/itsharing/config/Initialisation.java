package com.exe.itsharing.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.service.project.ProjectService;
import com.exe.itsharing.service.resource.ResourceService;
import com.exe.itsharing.service.skill.CategoryService;
import com.exe.itsharing.service.skill.SkillService;
import com.exe.itsharing.service.skill.UserSkillService;
import com.exe.itsharing.service.trade.TradeResourceService;
import com.exe.itsharing.service.trade.TradeBusinessService;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.user.RolePermissionService;
import com.exe.itsharing.service.user.UserService;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class Initialisation implements CommandLineRunner {
    private final UserService userService;
    private final NotificationService notificationService;
    private final RolePermissionService rolePermissionService;
    private final CategoryService categoryService;
    private final SkillService skillService;
    private final UserSkillService userSkillService;
    private final ProjectService projectService;
    private final TradeResourceService tradeResourceService;
    private final TradeBusinessService tradeBusinessService;
    private final TradePostService tradePostService;
    private final ResourceService resourceService;

    @Override
    public void run(String... args) throws Exception {
        userService.init();
        userService.initAdmin();
        notificationService.init();
        rolePermissionService.init();
        categoryService.init();
        skillService.init();
        userSkillService.init();
        projectService.init();
        tradeResourceService.init();
        tradeBusinessService.init();
        tradePostService.init();
        resourceService.init();
    }
}
