package com.exe.itsharing.controller;

import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.notification.NotificationDto;
import com.exe.itsharing.entity.notification.Notification;
import com.exe.itsharing.service.notification.NotificationService;

import lombok.RequiredArgsConstructor;

import java.security.Principal;
import java.util.List;
import java.util.Map;

import org.json.JSONObject;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.NOTIFICATION)
public class NotificationController {
    private final NotificationService notificationService;

    @GetMapping
    public List<NotificationDto> getNotifications(Principal principal) {
        String username = principal.getName();
        return notificationService
        .findByUsername(username)
        .stream()
        .map(notification -> notificationService.toDto(notification))
        .toList();
    }
    
    @PostMapping
    public NotificationDto createNotification(Principal principal, @RequestBody Map<String, String> body) {
        Notification notification = notificationService.create(
                principal.getName(),
                body.get("content"),
                body.get("url"),
                body.get("relatedId"));
        return notificationService.toDto(notification);
    }
    
    @PutMapping("/mark-read/{id}")
    public JSONObject markNotificationRead(Principal principal, @PathVariable Long id) {
        JSONObject response = new JSONObject();
        try {
            notificationService.markAsRead(principal, id);
            response.put("success", true);
            return response;
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("error", "Lỗi khi đánh dấu thông báo đã đọc: " + e.getMessage());
            return response;
        }
    }

    @PutMapping("/mark-all-read")
    public JSONObject markAllNotificationsRead(Principal principal) {
        JSONObject response = new JSONObject();
        try {
            notificationService.markAllAsRead(principal);
            response.put("success", true);
            return response;
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("error", "Lỗi khi đánh dấu tất cả thông báo đã đọc: " + e.getMessage());
            return response;
        }
    }
}
