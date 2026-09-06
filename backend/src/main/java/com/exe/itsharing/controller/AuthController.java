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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.JwtService;
import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.user.UserDto;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.service.sanction.SanctionService;
import com.exe.itsharing.service.user.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.AUTH)
public class AuthController {
    private final UserService userService;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final SanctionService sanctionService;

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
            // Tài khoản đang bị khóa tạm thời / vô hiệu hóa → chặn đăng nhập kèm thông báo rõ ràng
            if (request.username() != null) {
                User existing = userService.findById(request.username());
                if (existing != null) {
                    String blockMsg = sanctionService.loginBlockMessage(existing.getUsername());
                    if (blockMsg != null) {
                        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", blockMsg));
                    }
                }
            }
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.username(), request.password()));
            User user = userService.findById(authentication.getName());
            if (user == null || !user.getEnabled()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Tài khoản chưa được kích hoạt. Vui lòng kiểm tra email và xác thực tài khoản."));
            }

            String token = jwtService.generateToken(user.getUsername());
            return ResponseEntity.ok(Map.of(
                    "token", token,
                    "user", userService.toDto(user)));
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Tên đăng nhập hoặc mật khẩu không đúng"));
        }
    }

    /** POST /api/auth/register — Đăng ký user mới, trả về user DTO */
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        try {
            if (request.username() == null || request.username().isBlank()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Tên đăng nhập không được để trống"));
            }
            if (request.password() == null || request.password().length() < 8) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Mật khẩu phải có ít nhất 8 ký tự"));
            }
            if (request.email() == null || request.email().isBlank()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Email không được để trống"));
            }

            User newUser = userService.register(
                    request.username(),
                    request.password(),
                    request.fullname(),
                    request.email());
            return ResponseEntity.ok(Map.of(
                    "message", "Đăng ký thành công. Vui lòng kiểm tra email để kích hoạt tài khoản.",
                    "user", userService.toDto(newUser)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi đăng ký: " + e.getMessage()));
        }
    }

    @GetMapping("/verify-email")
    public ResponseEntity<?> verifyEmail(@RequestParam("token") String token) {
        boolean activated = userService.verifyAccount(token);
        if (activated) {
            return ResponseEntity.ok(Map.of("message", "Xác thực email thành công. Bạn có thể đăng nhập ngay."));
        }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", "Token xác thực không hợp lệ hoặc đã hết hạn."));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        try {
            if (request.email() == null || request.email().isBlank()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Email không được để trống"));
            }

            userService.forgotPassword(request.email());
            return ResponseEntity.ok(Map.of(
                    "message", "Nếu email đã được đăng ký, chúng tôi đã gửi hướng dẫn đặt lại mật khẩu."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi khi gửi email đặt lại mật khẩu: " + e.getMessage()));
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        try {
            if (request.token() == null || request.token().isBlank()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Token không được để trống"));
            }
            if (request.password() == null || request.password().length() < 8) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "Mật khẩu mới phải có ít nhất 8 ký tự"));
            }

            boolean reset = userService.resetPassword(request.token(), request.password());
            if (!reset) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "Token đặt lại mật khẩu không hợp lệ hoặc đã hết hạn."));
            }

            return ResponseEntity.ok(Map.of("message", "Đặt lại mật khẩu thành công. Bạn có thể đăng nhập lại."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Lỗi khi đặt lại mật khẩu: " + e.getMessage()));
        }
    }

    public record LoginRequest(String username, String password) {
    }

    public record RegisterRequest(String username, String password, String fullname, String email) {
    }

    public record ForgotPasswordRequest(String email) {
    }

    public record ResetPasswordRequest(String token, String password) {
    }
}
