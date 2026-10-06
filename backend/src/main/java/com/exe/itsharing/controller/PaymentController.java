package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.payment.PaymentDto;
import com.exe.itsharing.service.payment.PaymentService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.PAYMENT)
public class PaymentController {
    private final PaymentService paymentService;

    /** GET /api/payment/by-trade/{tradeId} — Payment (kèm QR) của một giao dịch. */
    @GetMapping("/by-trade/{tradeId}")
    public PaymentDto getByTrade(@PathVariable Long tradeId, Principal principal) {
        return paymentService.findDtoByTradeId(tradeId, principal);
    }

    /**
     * POST /api/payment/by-trade/{tradeId}/confirm
     * Chỉ NGƯỜI NHẬN tiền (payment.toUsername — tức trade.toUser) hoặc admin/moderator mới được
     * xác nhận "đã nhận tiền" → Payment về PAID. Đây là phản hồi thành công từ bên nhận để
     * getPermittedActions cho phép chuyển trade sang COMPLETION.
     */
    @PostMapping("/by-trade/{tradeId}/confirm")
    public PaymentDto confirmPaid(@PathVariable Long tradeId, Principal principal) {
        return paymentService.confirmPaid(tradeId, principal);
    }

    /** POST /api/payment/by-trade/{tradeId}/mark-transferred — bên trả báo đã chuyển khoản. */
    @PostMapping("/by-trade/{tradeId}/mark-transferred")
    public PaymentDto markTransferred(@PathVariable Long tradeId, Principal principal) {
        return paymentService.markTransferred(tradeId, principal);
    }

    /** GET /api/payment/mine — Các khoản mình đang phải trả. */
    @GetMapping("/mine")
    public List<PaymentDto> getMine(Principal principal) {
        return paymentService.findMine(principal);
    }

    /** GET /api/payment/received — Các khoản mình được nhận. */
    @GetMapping("/received")
    public List<PaymentDto> getReceived(Principal principal) {
        return paymentService.findReceived(principal);
    }

    /** GET /api/payment/pending — Danh sách Payment chờ thanh toán (admin). */
    @GetMapping("/pending")
    public List<PaymentDto> getPending(Principal principal) {
        return paymentService.findPendingForAdmin(principal);
    }
}
