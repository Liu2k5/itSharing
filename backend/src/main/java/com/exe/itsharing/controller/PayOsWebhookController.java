package com.exe.itsharing.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.membership.MembershipOrderDto;
import com.exe.itsharing.dto.payment.PaymentDto;
import com.exe.itsharing.service.membership.MembershipOrderService;
import com.exe.itsharing.service.payment.PayOsService;
import com.exe.itsharing.service.payment.PaymentService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Điểm nhận webhook thanh toán từ PayOS.
 *
 * PayOS gửi POST tới đây khi có giao dịch trên link thanh toán; endpoint CÔNG KHAI
 * (không cần JWT). Controller xác thực chữ ký HMAC-SHA256 (checksum key) trước khi
 * cập nhật trạng thái Payment.
 *
 * Webhook URL cần đăng ký trên my.payos.vn (hoặc gọi confirm-webhook) trỏ tới:
 * {@code https://<host>/api/payos/webhook}
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.PAYOS)
@Slf4j
public class PayOsWebhookController {
    private final PaymentService paymentService;
    private final MembershipOrderService membershipOrderService;
    private final PayOsService payOsService;

    @PostMapping("/webhook")
    public ResponseEntity<Map<String, Object>> webhook(
            @RequestBody(required = false) String rawBody,
            @RequestHeader(value = "x-payos-signature", required = false) String signature) {
        log.info("PayOS webhook nhận được payload: {}", rawBody);
        if (rawBody == null || rawBody.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Payload rỗng"));
        }
        try {
            PayOsService.PayOsWebhook webhook = payOsService.verifyWebhook(rawBody, signature);

            // 1) Webhook có thể thuộc ĐƠN MUA GÓI người dùng (membership order)
            MembershipOrderDto order = membershipOrderService.handlePayOsWebhook(webhook);
            if (order != null) {
                return ResponseEntity.ok(Map.of(
                        "success", true,
                        "message", "membership order updated",
                        "orderId", order.getId(),
                        "status", String.valueOf(order.getStatus())));
            }

            // 2) Ngược lại: Payment của giao dịch (trade)
            PaymentDto paid = paymentService.handlePayOsWebhook(webhook);
            if (paid == null) {
                // PayOS chỉ cần HTTP 2xx để ngừng gửi lại.
                return ResponseEntity.ok(Map.of("success", true, "message", "received"));
            }
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "payment updated",
                    "paymentId", paid.getId(),
                    "tradeId", paid.getTradeId(),
                    "status", String.valueOf(paid.getStatus())));
        } catch (IllegalArgumentException e) {
            log.warn("PayOS webhook từ chối: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        } catch (Exception e) {
            log.error("PayOS webhook xử lý lỗi: {}", e.getMessage());
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Lỗi xử lý webhook: " + e.getMessage()));
        }
    }
}
