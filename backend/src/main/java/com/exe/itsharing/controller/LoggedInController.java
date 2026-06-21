package com.exe.itsharing.controller;

import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.dto.notification.NotificationDto;
import com.exe.itsharing.service.notification.NotificationService;

import lombok.RequiredArgsConstructor;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;

@RestController
@RequiredArgsConstructor
public class LoggedInController {
    private final NotificationService notificationService;

    @GetMapping("/api/notification")
    public List<NotificationDto> getNotifications(Principal principal) {
        String username = principal.getName();
        return notificationService
        .findByUsername(username)
        .stream()
        .map(notification -> notificationService.toDto(notification))
        .toList();
    }
    

}
