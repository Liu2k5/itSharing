package com.exe.itsharing.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.payment.PaymentDto;
import com.exe.itsharing.service.payment.PaymentService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Điểm nhận callback (webhook) biến động số dư từ VietQR.
 * Khi bên trả chuyển khoản vào tài khoản người nhận, VietQR (api.vietqr.vn) sẽ POST
 * thông tin giao dịch về endpoint này; hệ thống đối soát và đánh dấu Payment PAID.
 *
 * Endpoint này CÔNG KHAI (không cần JWT) — VietQR gọi tới với x-api-key nếu cấu hình.
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.VIETQR)
@Slf4j
public class VietQrWebhookController {
    private final PaymentService paymentService;

    @PostMapping("/callback")
    public ResponseEntity<Map<String, Object>> callback(@RequestBody(required = false) Map<String, Object> body) {
        log.info("VietQR callback nhận được payload: {}", body);
        if (body == null || body.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Payload rỗng"));
        }

        // Payload thường chứa: accountNumber, amount/creditAmount, description/content, refNo/transactionId, ...
        String accountNumber = first(body, "accountNumber", "accountNo", "receiverAccount", "creditAccount", "benAccount");
        String amountRaw = first(body, "amount", "creditAmount", "transAmount", "value");
        String content = first(body, "description", "content", "addInfo", "refContent", "narration");
        String txId = first(body, "refNo", "transactionId", "transId", "bankTransactionId", "reference");

        if (accountNumber == null || amountRaw == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Thiếu accountNumber hoặc amount"));
        }
        Long amount;
        try {
            amount = Double.valueOf(Double.parseDouble(amountRaw.replace(",", ""))).longValue();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "amount không hợp lệ: " + amountRaw));
        }

        try {
            PaymentDto paid = paymentService.handleCallback(accountNumber, amount, content, txId);
            if (paid == null) {
                log.info("VietQR callback: chưa tìm thấy Payment PENDING khớp — trả về OK để không gửi lại.");
                return ResponseEntity.ok(Map.of("message", "received"));
            }
            return ResponseEntity.ok(Map.of(
                    "message", "payment updated",
                    "paymentId", paid.getId(),
                    "tradeId", paid.getTradeId(),
                    "status", String.valueOf(paid.getStatus())));
        } catch (Exception e) {
            log.error("VietQR callback xử lý lỗi: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("message", "Lỗi xử lý callback: " + e.getMessage()));
        }
    }

    private String first(Map<String, Object> body, String... keys) {
        for (String key : keys) {
            Object v = body.get(key);
            if (v != null) {
                return String.valueOf(v);
            }
        }
        return null;
    }
}
