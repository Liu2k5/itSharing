package com.exe.itsharing.controller;

import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.notification.NotificationDto;
import com.exe.itsharing.service.notification.NotificationService;

import lombok.RequiredArgsConstructor;

import java.security.Principal;
import java.util.List;

import org.json.JSONObject;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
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
    
    @PostMapping("/{id}/mark-read")
    public JSONObject markNotificationRead(Principal principal, @PathVariable Long id) {
        JSONObject response = new JSONObject();
        try {
            String username = principal.getName();
            notificationService.markAsRead(username, id);
            response.put("success", true);
            return response;
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("error", "Error marking notification as read: " + e.getMessage());
            return response;
        }
    }

    @PostMapping("/mark-all-read")
    public JSONObject markAllNotificationsRead(Principal principal) {
        JSONObject response = new JSONObject();
        try {
            String username = principal.getName();
            notificationService.markAllAsRead(username);
            response.put("success", true);
            return response;
        } catch (RuntimeException e) {
            response.put("success", false);
            response.put("error", "Error marking all notifications as read: " + e.getMessage());
            return response;
        }
    }
}
