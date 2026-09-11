package com.exe.itsharing.controller;

import java.security.Principal;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.stats.DashboardStatsDto;
import com.exe.itsharing.service.stats.DashboardStatsService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.STATS)
public class DashboardStatsController {
    private final DashboardStatsService dashboardStatsService;

    /** GET /api/stats — số liệu thống kê cho trang chủ Moderator/Admin. */
    @GetMapping
    public DashboardStatsDto getStats(Principal principal) {
        return dashboardStatsService.getStats(principal);
    }
}
