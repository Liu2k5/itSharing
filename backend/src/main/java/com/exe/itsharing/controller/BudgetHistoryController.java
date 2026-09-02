package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.user.BudgetHistoryDto;
import com.exe.itsharing.service.user.BudgetHistoryService;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.BUDGET_HISTORY)
public class BudgetHistoryController {
    private final BudgetHistoryService budgetHistoryService;
    private final ValidationUtils validationUtils;

    /** GET /api/budget-history — Lịch sử điểm của user hiện tại */
    @GetMapping
    public List<BudgetHistoryDto> getMyHistory(Principal principal) {
        return budgetHistoryService.findByUsername(principal.getName()).stream()
                .map(budgetHistoryService::toDto)
                .toList();
    }

    /** GET /api/budget-history/all — Toàn bộ lịch sử điểm (admin/moderator) */
    @GetMapping("/all")
    public List<BudgetHistoryDto> getAllHistory(Principal principal) {
        validationUtils.checkPrincipal(principal);
        if (!validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Bạn không có quyền xem toàn bộ lịch sử điểm");
        }
        return budgetHistoryService.findAll().stream()
                .map(budgetHistoryService::toDto)
                .toList();
    }
}
