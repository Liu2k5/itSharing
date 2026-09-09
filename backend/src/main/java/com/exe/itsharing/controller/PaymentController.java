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
import com.exe.itsharing.enums.PaymentStatus;
import com.exe.itsharing.service.payment.PaymentService;
import com.exe.itsharing.util.ValidationUtils;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.PAYMENT)
public class PaymentController {
    private final PaymentService paymentService;
    private final ValidationUtils validationUtils;

    /** GET /api/payment/by-trade/{tradeId} — Payment (kèm QR) của một giao dịch. */
    @GetMapping("/by-trade/{tradeId}")
    public PaymentDto getByTrade(@PathVariable Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return paymentService.findDtoByTradeId(tradeId);
    }

    /**
     * POST /api/payment/by-trade/{tradeId}/confirm
     * Bên trả (hoặc admin/moderator) xác nhận đã chuyển khoản cho trade đã hoàn thành.
     */
    @PostMapping("/by-trade/{tradeId}/confirm")
    public PaymentDto confirmPaid(@PathVariable Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return paymentService.markPaid(tradeId, principal.getName());
    }

    /** GET /api/payment/mine — Các khoản mình đang phải trả. */
    @GetMapping("/mine")
    public List<PaymentDto> getMine(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return paymentService.findMine(principal.getName());
    }

    /** GET /api/payment/received — Các khoản mình được nhận. */
    @GetMapping("/received")
    public List<PaymentDto> getReceived(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return paymentService.findReceived(principal.getName());
    }

    /** GET /api/payment/pending — Danh sách Payment chờ thanh toán (admin). */
    @GetMapping("/pending")
    public List<PaymentDto> getPending(Principal principal) {
        validationUtils.checkPrincipal(principal);
        if (!validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Bạn không có quyền xem danh sách thanh toán chờ xử lý");
        }
        return paymentService.findByStatus(PaymentStatus.PENDING);
    }
}
