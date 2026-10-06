package com.exe.itsharing.service.payment;

import java.security.Principal;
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
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Quản lý thanh toán (Payment) của một giao dịch.
 * - Khi giao dịch hoàn thành (COMPLETION): tạo Payment PENDING kèm mã QR VietQR
 *   để bên trả (fromUser) chuyển khoản trực tiếp tới tài khoản ngân hàng của người nhận (toUser).
 * - Bên trả báo đã chuyển khoản: transferConfirmed = false.
 * - Bên nhận xác nhận thực tế (hoặc webhook đối soát): transferConfirmed = true và Payment PAID.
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
    private final ValidationUtils validationUtils;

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
                .transferConfirmed(entity.getTransferConfirmed())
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
                .transferConfirmed(dto.getTransferConfirmed())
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

    /** True nếu trade đã có Payment và đang ở trạng thái PAID (bên nhận xác nhận đã nhận tiền). */
    public boolean isPaid(Long tradeId) {
        Payment payment = findByTradeId(tradeId);
        return payment != null && payment.getStatus() == PaymentStatus.PAID;
    }

    /** True nếu trade đã có Payment (dù PENDING hay PAID) — dùng để biết QR đã sinh chưa. */
    public boolean existsForTrade(Long tradeId) {
        return findByTradeId(tradeId) != null;
    }

    public PaymentDto findDtoByTradeId(Long tradeId) {
        return toDto(findByTradeId(tradeId));
    }

    // ─── Truy vấn/xác nhận thanh toán: kiểm tra quyền + tham số tại service ───

    /**
     * Payment (kèm QR) của một giao dịch. Chỉ người trả, người nhận hoặc admin/moderator
     * được xem. Trả về null nếu giao dịch chưa có Payment.
     */
    public PaymentDto findDtoByTradeId(Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Payment payment = findByTradeId(tradeId);
        if (payment == null) {
            return null;
        }
        boolean involved = principal.getName().equals(payment.getFromUsername())
                || principal.getName().equals(payment.getToUsername());
        if (!involved && !validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Bạn không có quyền xem thông tin thanh toán của giao dịch này");
        }
        return toDto(payment);
    }

    /**
     * Xác nhận "đã nhận tiền": chỉ NGƯỜI NHẬN tiền hoặc admin/moderator được phép.
     * Đây là phản hồi thành công từ bên nhận để trade được chuyển sang COMPLETION.
     */
    public PaymentDto confirmPaid(Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Payment payment = findByTradeId(tradeId);
        if (payment == null) {
            throw new IllegalArgumentException("Chưa có yêu cầu thanh toán cho giao dịch này.");
        }
        boolean isReceiver = principal.getName().equals(payment.getToUsername());
        if (!isReceiver && !validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Chỉ người nhận tiền mới được xác nhận đã nhận chuyển khoản.");
        }
        if (!Boolean.FALSE.equals(payment.getTransferConfirmed())) {
            throw new IllegalArgumentException("Bên trả tiền chưa đánh dấu đã chuyển khoản.");
        }
        return markPaid(tradeId, principal.getName());
    }

    /** Bên trả tiền báo đã chuyển khoản; chờ bên nhận xác nhận thực tế. */
    @Transactional
    public PaymentDto markTransferred(Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Payment payment = findByTradeId(tradeId);
        if (payment == null) {
            throw new IllegalArgumentException("Chưa có yêu cầu thanh toán cho giao dịch này.");
        }
        if (!principal.getName().equals(payment.getFromUsername())) {
            throw new IllegalArgumentException("Chỉ bên trả tiền mới được đánh dấu đã chuyển khoản.");
        }
        if (payment.getStatus() == PaymentStatus.PAID || Boolean.TRUE.equals(payment.getTransferConfirmed())) {
            return toDto(payment);
        }
        payment.setTransferConfirmed(Boolean.FALSE);
        try {
            return toDto(paymentRepository.save(payment));
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi ghi nhận đã chuyển khoản cho giao dịch #" + tradeId + ": " + e.getMessage(), e);
        }
    }

    /** Các khoản mình đang phải trả. */
    public List<PaymentDto> findMine(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return findMine(principal.getName());
    }

    /** Các khoản mình được nhận. */
    public List<PaymentDto> findReceived(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return findReceived(principal.getName());
    }

    /** Danh sách Payment đang chờ thanh toán (chỉ admin/moderator). */
    public List<PaymentDto> findPendingForAdmin(Principal principal) {
        validationUtils.checkAdminOrModerator(principal,
                "Bạn không có quyền xem danh sách thanh toán chờ xử lý");
        return findByStatus(PaymentStatus.PENDING);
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
        try {
            payment = paymentRepository.save(payment);
            log.info("PaymentService: tạo Payment #{} cho trade #{} — {} → {} ({} VND)",
                    payment.getId(), trade.getId(), payer != null ? payer.getUsername() : "?",
                    receiver.getUsername(), amount);
            return toDto(payment);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo yêu cầu thanh toán cho giao dịch #" + trade.getId() + ": " + e.getMessage(), e);
        }
    }

    /** Bên nhận hoặc webhook xác nhận thanh toán thành công và đưa Payment về PAID. */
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
        payment.setTransferConfirmed(Boolean.TRUE);
        payment.setPaidAt(LocalDateTime.now());
        try {
            paymentRepository.save(payment);
            log.info("PaymentService: trade #{} đã được xác nhận thanh toán bởi {}",
                    tradeId, actorUsername != null ? actorUsername : "webhook");
            return toDto(payment);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xác nhận thanh toán cho giao dịch #" + tradeId + ": " + e.getMessage(), e);
        }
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
        try {
            paymentRepository.save(payment);
            log.info("PayOS webhook: Payment #{} của trade #{} đã PAID ({} VND)",
                    payment.getId(), payment.getTradeId(), payment.getAmount());
            return toDto(payment);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi cập nhật Payment từ webhook PayOS: " + e.getMessage(), e);
        }
    }

    public List<PaymentDto> findByStatus(PaymentStatus status) {
        return paymentRepository.findByStatus(status).stream()
                .map(this::toDto)
                .toList();
    }
}
