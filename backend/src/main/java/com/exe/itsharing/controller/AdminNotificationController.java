package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.notification.AdminNotificationDto;
import com.exe.itsharing.service.notification.AdminNotificationService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.ADMIN_NOTIFICATION)
public class AdminNotificationController {
    private final AdminNotificationService adminNotificationService;

    @GetMapping
    public List<AdminNotificationDto> getLatest() {
        return adminNotificationService.findLatest();
    }

    @PostMapping
    public AdminNotificationDto create(@RequestBody AdminNotificationDto dto, Principal principal) {
        return adminNotificationService.create(dto, principal);
    }
}