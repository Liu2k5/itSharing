package com.exe.itsharing.config;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.exe.itsharing.controller.AdminNotificationController;
import com.exe.itsharing.controller.ConversationController;
import com.exe.itsharing.controller.DashboardStatsController;
import com.exe.itsharing.controller.ForumPostController;
import com.exe.itsharing.controller.ReportController;
import com.exe.itsharing.controller.SanctionController;
import com.exe.itsharing.controller.TradePostController;
import com.exe.itsharing.controller.UserController;

/**
 * Xử lý lỗi cho riêng các controller kiểm duyệt/thống kê để trả về
 * JSON {message} cho frontend hiển thị popup, không làm ảnh hưởng các controller khác.
 */
@RestControllerAdvice(assignableTypes = {
        ReportController.class,
        DashboardStatsController.class,
        AdminNotificationController.class,
        TradePostController.class,
        ForumPostController.class,
        ConversationController.class,
        SanctionController.class,
        UserController.class
})
public class ModerationExceptionAdvice {

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> handleIllegalArgument(IllegalArgumentException e) {
        String message = e.getMessage() == null || e.getMessage().isBlank()
                ? "Yêu cầu không hợp lệ" : e.getMessage();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", message));
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, String>> handleRuntime(RuntimeException e) {
        String message = e.getMessage() == null || e.getMessage().isBlank()
                ? "Đã có lỗi xảy ra, vui lòng thử lại" : e.getMessage();
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", message));
    }
}
