package com.exe.itsharing.controller;

import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.service.user.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {
    private final UserService userService;

    @GetMapping("/me")
    public UserDto getCurrentUser(Principal principal) {
        if (principal == null) {
            return null; // Trả về null nếu người dùng chưa đăng nhập
        }
        User user = userService.findById(principal.getName());
        return userService.toDto(user);
    }
}
