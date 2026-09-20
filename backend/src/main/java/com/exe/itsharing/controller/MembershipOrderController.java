package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.membership.MembershipOrderDto;
import com.exe.itsharing.service.membership.MembershipOrderService;

import lombok.RequiredArgsConstructor;

/**
 * API MUA GÓI NGƯỜI DÙNG (membership order).
 *
 * <pre>
 * POST /api/membership/orders?packageCode=GOLD        — tạo đơn mua gói (kèm QR / link PayOS)
 * GET  /api/membership/orders/mine                    — danh sách đơn của tôi
 * GET  /api/membership/orders/{id}                    — chi tiết một đơn
 * POST /api/membership/orders/{id}/claim              — người mua báo đã chuyển khoản
 * POST /api/membership/orders/{id}/confirm            — ADMIN/MODERATOR xác nhận đã nhận tiền
 * POST /api/membership/orders/{id}/cancel             — huỷ đơn đang chờ
 * GET  /api/membership/orders/pending                 — (ADMIN/MODERATOR) đơn chờ thanh toán
 * </pre>
 */
@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.MEMBERSHIP + "/orders")
public class MembershipOrderController {
    private final MembershipOrderService membershipOrderService;

    /** POST /api/membership/orders?packageCode=SILVER — tạo (hoặc lấy lại) đơn mua gói đang chờ. */
    @PostMapping
    public MembershipOrderDto createOrder(@RequestParam("packageCode") String packageCode,
            Principal principal) {
        return membershipOrderService.createOrder(packageCode, principal);
    }

    /** GET /api/membership/orders/mine — danh sách đơn mua gói của người dùng hiện tại. */
    @GetMapping("/mine")
    public List<MembershipOrderDto> getMyOrders(Principal principal) {
        return membershipOrderService.findMine(principal);
    }

    /** GET /api/membership/orders/pending — danh sách đơn chờ thanh toán (ADMIN/MODERATOR). */
    @GetMapping("/pending")
    public List<MembershipOrderDto> getPendingOrders(Principal principal) {
        return membershipOrderService.findPending(principal);
    }

    /** GET /api/membership/orders/{id} — chi tiết đơn (chủ đơn hoặc quản trị viên). */
    @GetMapping("/{id}")
    public MembershipOrderDto getOrder(@PathVariable Long id, Principal principal) {
        return membershipOrderService.findById(id, principal);
    }

    /** POST /api/membership/orders/{id}/claim — người mua xác nhận đã chuyển khoản. */
    @PostMapping("/{id}/claim")
    public MembershipOrderDto claimPaid(@PathVariable Long id,
            @RequestBody(required = false) ClaimRequest request,
            Principal principal) {
        return membershipOrderService.claimPaid(id, request == null ? null : request.note(), principal);
    }

    /** POST /api/membership/orders/{id}/confirm — ADMIN/MODERATOR xác nhận và kích hoạt gói. */
    @PostMapping("/{id}/confirm")
    public MembershipOrderDto confirmPaid(@PathVariable Long id, Principal principal) {
        return membershipOrderService.confirmPaid(id, principal);
    }

    /** POST /api/membership/orders/{id}/cancel — huỷ đơn đang chờ thanh toán. */
    @PostMapping("/{id}/cancel")
    public MembershipOrderDto cancelOrder(@PathVariable Long id, Principal principal) {
        return membershipOrderService.cancel(id, principal);
    }

    public record ClaimRequest(String note) {
    }
}
