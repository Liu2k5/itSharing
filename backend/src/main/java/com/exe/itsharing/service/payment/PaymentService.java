package com.exe.itsharing.service.payment;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.payment.PaymentDto;
import com.exe.itsharing.entity.bank.Bank;
import com.exe.itsharing.entity.payment.Payment;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.PaymentStatus;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.payment.PaymentRepository;
import com.exe.itsharing.service.bank.BankService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Quản lý thanh toán (Payment) của một giao dịch.
 * - Khi giao dịch hoàn thành (COMPLETION): tạo Payment PENDING kèm mã QR VietQR
 *   để bên trả (fromUser) chuyển khoản trực tiếp tới tài khoản ngân hàng của người nhận (toUser).
 * - Xác nhận thủ công (nút "Tôi đã chuyển khoản") hoặc webhook đối soát đưa Payment về PAID.
 *
 * PayOS hiện KHÔNG dùng cho thanh toán giao dịch (để dành cho gói thành viên sau này).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService implements DtoMapping<Payment, PaymentDto> {
    private final PaymentRepository paymentRepository;
    private final BankService bankService;
    private final VietQrService vietQrService;

    @Override
    @Transactional
    public PaymentDto toDto(Payment entity) {
        if (entity == null) {
            return null;
        }
        return PaymentDto.builder()
                .id(entity.getId())
                .tradeId(entity.getTradeId())
                .fromUsername(entity.getFromUsername())
                .toUsername(entity.getToUsername())
                .amount(entity.getAmount())
                .bankBin(entity.getBankBin())
                .bankCode(entity.getBankCode())
                .accountNumber(entity.getAccountNumber())
                .accountName(entity.getAccountName())
                .content(entity.getContent())
                .payosOrderCode(entity.getPayosOrderCode())
                .payosLinkId(entity.getPayosLinkId())
                .checkoutUrl(entity.getCheckoutUrl())
                .qrImageUrl(entity.getQrImageUrl())
                .status(entity.getStatus())
                .createdAt(entity.getCreatedAt())
                .paidAt(entity.getPaidAt())
                .bankTransactionId(entity.getBankTransactionId())
                .build();
    }

    @Override
    public Payment toEntity(PaymentDto dto) {
        if (dto == null) {
            return null;
        }
        return Payment.builder()
                .id(dto.getId())
                .tradeId(dto.getTradeId())
                .fromUsername(dto.getFromUsername())
                .toUsername(dto.getToUsername())
                .amount(dto.getAmount())
                .bankBin(dto.getBankBin())
                .bankCode(dto.getBankCode())
                .accountNumber(dto.getAccountNumber())
                .accountName(dto.getAccountName())
                .content(dto.getContent())
                .payosOrderCode(dto.getPayosOrderCode())
                .payosLinkId(dto.getPayosLinkId())
                .checkoutUrl(dto.getCheckoutUrl())
                .qrImageUrl(dto.getQrImageUrl())
                .status(dto.getStatus())
                .createdAt(dto.getCreatedAt())
                .paidAt(dto.getPaidAt())
                .bankTransactionId(dto.getBankTransactionId())
                .build();
    }

    public Payment findById(Long id) {
        return id == null ? null : paymentRepository.findById(id).orElse(null);
    }

    public Payment findByTradeId(Long tradeId) {
        return tradeId == null ? null : paymentRepository.findByTradeId(tradeId).orElse(null);
    }

    public PaymentDto findDtoByTradeId(Long tradeId) {
        return toDto(findByTradeId(tradeId));
    }

    public List<PaymentDto> findMine(String username) {
        return paymentRepository.findByFromUsernameOrderByCreatedAtDesc(username).stream()
                .map(this::toDto)
                .toList();
    }

    public List<PaymentDto> findReceived(String username) {
        return paymentRepository.findByToUsernameOrderByCreatedAtDesc(username).stream()
                .map(this::toDto)
                .toList();
    }

    /**
     * Tạo (hoặc trả về nếu đã có) Payment PENDING cho một giao dịch hoàn thành.
     * Người trả tiền = trade.fromUser; người nhận = trade.toUser.
     * QR VietQR được sinh từ tài khoản ngân hàng của NGƯỜI NHẬN — tiền chuyển thẳng tới NH người nhận.
     */
    @Transactional
    public PaymentDto createForCompletedTrade(Trade trade) {
        if (trade == null) {
            return null;
        }
        Payment existing = findByTradeId(trade.getId());
        if (existing != null) {
            return toDto(existing);
        }

        User payer = trade.getFromUser();
        User receiver = trade.getToUser();
        Long amount = trade.getPrice();
        if (amount == null || amount <= 0) {
            return null;
        }
        if (receiver == null || receiver.getBankAccountNumber() == null
                || receiver.getBankAccountNumber().isBlank()) {
            throw new IllegalArgumentException(
                    "Người nhận chưa cập nhật thông tin tài khoản ngân hàng để nhận thanh toán.");
        }

        Bank bank = bankService.findByBin(receiver.getBankBin());
        String refCode = "ITSHARING-" + (trade.getTradePost() != null ? trade.getTradePost().getId() : trade.getId())
                + "-" + trade.getId();
        String qrUrl = vietQrService.buildQrImageUrl(
                bank != null ? bank.getCode() : receiver.getBankBin(),
                receiver.getBankAccountNumber(),
                receiver.getBankAccountName(),
                amount,
                refCode);

        Payment payment = Payment.builder()
                .tradeId(trade.getId())
                .fromUsername(payer != null ? payer.getUsername() : null)
                .toUsername(receiver.getUsername())
                .amount(amount)
                .bankBin(receiver.getBankBin())
                .bankCode(bank != null ? bank.getCode() : null)
                .accountNumber(receiver.getBankAccountNumber())
                .accountName(receiver.getBankAccountName())
                .content(refCode)
                .qrImageUrl(qrUrl)
                .status(PaymentStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .build();
        payment = paymentRepository.save(payment);
        log.info("PaymentService: tạo Payment #{} cho trade #{} — {} → {} ({} VND)",
                payment.getId(), trade.getId(), payer != null ? payer.getUsername() : "?",
                receiver.getUsername(), amount);
        return toDto(payment);
    }

    /**
     * Người dùng xác nhận đã chuyển khoản (hoặc admin/moderator), hoặc được gọi bởi
     * nút xác nhận khi chưa có callback tự động. Đưa Payment về PAID.
     */
    @Transactional
    public PaymentDto markPaid(Long tradeId, String actorUsername) {
        Payment payment = findByTradeId(tradeId);
        if (payment == null) {
            throw new IllegalArgumentException("Không tìm thấy yêu cầu thanh toán cho giao dịch #" + tradeId);
        }
        if (payment.getStatus() == PaymentStatus.PAID) {
            return toDto(payment);
        }
        payment.setStatus(PaymentStatus.PAID);
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);
        log.info("PaymentService: trade #{} đã được xác nhận thanh toán bởi {}",
                tradeId, actorUsername != null ? actorUsername : "webhook");
        return toDto(payment);
    }

    /**
     * Xử lý webhook PayOS (đã xác thực chữ ký ở controller): khớp theo payosOrderCode
     * rồi đưa Payment về PAID. Trả về PaymentDto nếu xử lý được, ngược lại null.
     */
    @Transactional
    public PaymentDto handlePayOsWebhook(PayOsService.PayOsWebhook webhook) {
        if (webhook == null || webhook.orderCode() == null) {
            log.warn("PayOS webhook bỏ qua: thiếu orderCode");
            return null;
        }
        Payment payment = paymentRepository.findByPayosOrderCode(webhook.orderCode()).orElse(null);
        if (payment == null) {
            log.info("PayOS webhook không tìm thấy Payment với orderCode {}", webhook.orderCode());
            return null;
        }
        boolean success = "00".equals(webhook.code()) && "PAID".equalsIgnoreCase(webhook.status());
        if (!success) {
            log.info("PayOS webhook: Payment #{} của trade #{} chưa PAID (code={}, status={})",
                    payment.getId(), payment.getTradeId(), webhook.code(), webhook.status());
            return null;
        }
        if (payment.getStatus() == PaymentStatus.PAID) {
            return toDto(payment);
        }
        payment.setBankTransactionId(webhook.reference());
        payment.setStatus(PaymentStatus.PAID);
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);
        log.info("PayOS webhook: Payment #{} của trade #{} đã PAID ({} VND)",
                payment.getId(), payment.getTradeId(), payment.getAmount());
        return toDto(payment);
    }

    public List<PaymentDto> findByStatus(PaymentStatus status) {
        return paymentRepository.findByStatus(status).stream()
                .map(this::toDto)
                .toList();
    }
}
