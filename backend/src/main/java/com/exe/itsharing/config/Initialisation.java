package com.exe.itsharing.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.service.project.ProjectMemberService;
import com.exe.itsharing.service.project.ProjectService;
import com.exe.itsharing.service.project.ProjectTaskService;
import com.exe.itsharing.service.resource.ResourceService;
import com.exe.itsharing.service.skill.CategoryService;
import com.exe.itsharing.service.skill.SkillService;
import com.exe.itsharing.service.skill.UserSkillService;
import com.exe.itsharing.service.trade.BillService;
import com.exe.itsharing.service.trade.TradeBusinessService;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.service.forum.ForumPostService;
import com.exe.itsharing.service.trade.TradePostService;
import com.exe.itsharing.service.bank.BankService;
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
    private final ProjectMemberService projectMemberService;
    private final ProjectTaskService projectTaskService;
    private final ResourceService resourceService;
    private final TradeBusinessService tradeBusinessService;
    private final TradePostService tradePostService;
    private final ForumPostService forumPostService;
    private final BillService billService;
    private final TradeService tradeService;
    private final BankService bankService;

    @Override
    public void run(String... args) throws Exception {
        userService.init();
        userService.initAdmin();
        // Chuẩn hoá email đã có về chữ thường để ràng buộc UNIQUE(email) chặn được trùng khác kiểu chữ
        userService.normalizeEmails();
        // Gán NH + số TK mẫu cho user demo đã tồn tại (để Bill/Payment COMPLETION không bị chặn)
        userService.ensureDemoBankAccounts();
        // Gán gói mẫu: member = Free, member2 = Bạc, member3 = Vàng
        userService.ensureDemoPackages();
        notificationService.init();
        rolePermissionService.init();
        categoryService.init();
        skillService.init();
        userSkillService.init();
        projectService.init();
        projectMemberService.init();
        projectTaskService.init();
        tradeBusinessService.init();
        tradePostService.init();
        tradeService.init();
        resourceService.init();
        forumPostService.init();
        billService.init();
        bankService.init();
        // Đồng bộ lại danh mục ngân hàng (BIN ↔ code ↔ logo CDN mới) cho dữ liệu đã có
        bankService.syncCatalog();
    }
}
