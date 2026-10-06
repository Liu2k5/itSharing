package com.exe.itsharing.entity.payment;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.enums.PaymentStatus;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Yêu cầu thanh toán của một giao dịch (Trade).
 * Khi giao dịch hoàn thành (COMPLETION), hệ thống sinh một Payment PENDING và tạo
 * link thanh toán PayOS (checkoutUrl + mã QR) để bên trả tiền (fromUser) thanh toán.
 * Webhook PayOS (đã xác thực chữ ký) hoặc nút xác nhận thủ công sẽ đưa trạng thái về PAID.
 */
@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name = "payment")
public class Payment implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Giao dịch cần thanh toán. */
    private Long tradeId;

    /** Người trả tiền (fromUser của Trade). */
    private String fromUsername;

    /** Người nhận tiền (toUser của Trade). */
    private String toUsername;

    /** Số tiền cần chuyển (lấy từ Trade.price). */
    private Long amount;

    /** Mã BIN ngân hàng người nhận. */
    private String bankBin;

    /** Mã viết tắt ngân hàng người nhận (dùng để sinh QR). */
    private String bankCode;

    /** Số tài khoản người nhận. */
    private String accountNumber;

    /** Tên chủ tài khoản người nhận. */
    private String accountName;

    /** Nội dung chuyển khoản (refCode) dùng để đối soát khi callback. */
    private String content;

    /** Mã đơn hàng duy nhất bên PayOS (orderCode) để khớp webhook. */
    private Long payosOrderCode;

    /** Id link thanh toán PayOS (paymentLinkId). */
    private String payosLinkId;

    /** URL trang thanh toán PayOS (hosted checkout) để mở cho bên trả. */
    @jakarta.persistence.Column(length = 1000)
    private String checkoutUrl;

    /** Mã QR PayOS trả về (data URL hoặc chuỗi EMV) — để hiển thị/quét. */
    @jakarta.persistence.Column(length = 1000)
    private String qrImageUrl;

    @Enumerated(EnumType.STRING)
    private PaymentStatus status;

    /** null = bên trả chưa báo chuyển khoản, false = đã báo, true = bên nhận đã xác nhận. */
    private Boolean transferConfirmed;

    private LocalDateTime createdAt;

    private LocalDateTime paidAt;

    /** Mã giao dịch bên ngân hàng trả về qua callback (nếu có). */
    private String bankTransactionId;
}
