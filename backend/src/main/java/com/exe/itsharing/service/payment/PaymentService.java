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
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.service.bank.BankService;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Quản lý thanh toán (Payment) của một giao dịch.
 * - Khi giao dịch hoàn thành (COMPLETION): tạo Payment PENDING, sinh QR cho tài khoản người nhận.
 * - Callback biến động số dư từ VietQR (hoặc cập nhật thủ công) sẽ đưa Payment về PAID.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentService implements DtoMapping<Payment, PaymentDto> {
    private final PaymentRepository paymentRepository;
    private final TradeRepository tradeRepository;
    private final UserRepository userRepository;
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
     * QR được sinh từ tài khoản ngân hàng của NGƯỜI NHẬN.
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

    /** Cập nhật Payment từ sự kiện webhook (đã xác thực bên ngoài). */
    @Transactional
    public void applyWebhookTransaction(Long tradeId, String bankTransactionId) {
        Payment payment = findByTradeId(tradeId);
        if (payment == null) {
            throw new IllegalArgumentException("Không tìm thấy Payment cho trade #" + tradeId);
        }
        payment.setBankTransactionId(bankTransactionId);
        payment.setStatus(PaymentStatus.PAID);
        payment.setPaidAt(LocalDateTime.now());
        paymentRepository.save(payment);
    }

    /**
     * Xử lý callback biến động số dư từ VietQR (webhook): đối soát theo
     * accountNumber + amount + nội dung (content chứa mã refCode) rồi đánh dấu PAID.
     * Trả về PaymentDto nếu tìm thấy & đã xử lý, ngược lại null.
     */
    @Transactional
    public PaymentDto handleCallback(String accountNumber, Long amount, String content, String bankTransactionId) {
        if (accountNumber == null || accountNumber.isBlank() || amount == null || amount <= 0) {
            log.warn("VietQR callback bỏ qua: thiếu accountNumber/amount");
            return null;
        }
        List<Payment> candidates = paymentRepository
                .findByAccountNumberAndAmountAndStatusOrderByIdDesc(accountNumber, amount, PaymentStatus.PENDING);
        if (candidates.isEmpty()) {
            log.info("VietQR callback không khớp Payment PENDING nào: {} ({})", accountNumber, amount);
            return null;
        }
        Payment match = null;
        if (content != null && !content.isBlank()) {
            String norm = content.replaceAll("\\s+", "").toLowerCase();
            for (Payment p : candidates) {
                if (p.getContent() != null && norm.contains(p.getContent().toLowerCase())) {
                    match = p;
                    break;
                }
            }
        }
        if (match == null) {
            match = candidates.get(0);
        }
        match.setBankTransactionId(bankTransactionId);
        match.setStatus(PaymentStatus.PAID);
        match.setPaidAt(LocalDateTime.now());
        paymentRepository.save(match);
        log.info("VietQR callback: Payment #{} của trade #{} đã PAID ({} VND)",
                match.getId(), match.getTradeId(), match.getAmount());
        return toDto(match);
    }

    public List<PaymentDto> findByStatus(PaymentStatus status) {
        return paymentRepository.findByStatus(status).stream()
                .map(this::toDto)
                .toList();
    }
}
