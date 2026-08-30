package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.JwtService;
import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.service.user.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.AUTH)
public class AuthController {
    private final UserService userService;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @GetMapping("/me")
    public UserDto getCurrentUser(Principal principal) {
        if (principal == null) {
            return null; // Trả về null nếu người dùng chưa đăng nhập
        }
        User user = userService.findById(principal.getName());
        return userService.toDto(user);
    }

    /** POST /api/auth/login — Đăng nhập, trả về JWT token + thông tin user */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.username(), request.password()));
            String username = authentication.getName();
            String token = jwtService.generateToken(username);
            User user = userService.findById(username);
            return ResponseEntity.ok(Map.of(
                    "token", token,
                    "user", userService.toDto(user)));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Tên đăng nhập hoặc mật khẩu không đúng"));
        }
    }

    public record LoginRequest(String username, String password) {
    }
}
