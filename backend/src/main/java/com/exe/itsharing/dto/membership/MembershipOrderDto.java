package com.exe.itsharing.dto.membership;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO cho ĐƠN MUA GÓI người dùng — trả về cho trang mua gói và trang quản trị.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class MembershipOrderDto {
    private Long id;
    private String username;

    /** Mã gói: SILVER | GOLD. */
    private String packageCode;
    private String packageLabel;
    private String packageDisplayName;

    private Long amount;
    private String amountLabel;
    private Integer durationDays;
    private String durationLabel;

    /** PENDING | PAID | CANCELLED | EXPIRED */
    private String status;
    private String statusLabel;

    private Long orderCode;
    private String checkoutUrl;
    private String qrImageUrl;

    private String bankBin;
    private String bankCode;
    private String accountNumber;
    private String accountName;
    private String content;

    /** Quyền lợi của gói được mua (để hiển thị lại khi xem đơn). */
    private PackageDto rights;

    private Boolean claimedByBuyer;
    private LocalDateTime claimedAt;
    private String claimNote;

    private LocalDateTime createdAt;
    private LocalDateTime paidAt;
    private String confirmedBy;

    /** true nếu đơn đang chờ và còn trong thời hạn thanh toán. */
    private Boolean payable;
}
