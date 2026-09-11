package com.exe.itsharing.config;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

/**
 * Xử lý ngoại lệ TOÀN CỤC cho mọi controller.
 *
 * Mọi lệnh kiểm tra tham số / phân quyền đã được chuyển từ controller xuống service;
 * service ném {@link IllegalArgumentException} hoặc {@link RuntimeException} khi dữ liệu
 * không hợp lệ. Advice này "hứng" các ngoại lệ đó và trả về JSON {@code {message}} với
 * HTTP 400 để frontend hiển thị popup, thay vì phải try/catch thủ công ở từng controller.
 */
@RestControllerAdvice
public class GlobalExceptionAdvice {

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
