package com.exe.itsharing.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.stats.PublicStatsDto;
import com.exe.itsharing.service.stats.PublicStatsService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.PUBLIC_STATS)
public class PublicStatsController {
    private final PublicStatsService publicStatsService;

    /** GET /api/public-stats — số liệu công khai cho đầu trang giới thiệu (không cần đăng nhập). */
    @GetMapping
    public PublicStatsDto getStats() {
        return publicStatsService.getStats();
    }
}
