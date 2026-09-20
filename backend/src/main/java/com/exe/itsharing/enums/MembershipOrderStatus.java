package com.exe.itsharing.enums;

/**
 * Trạng thái của một ĐƠN MUA GÓI người dùng (MembershipOrder).
 */
public enum MembershipOrderStatus {
    /** Đã tạo, đang chờ người dùng thanh toán. */
    PENDING,
    /** Đã nhận được tiền (webhook PayOS hoặc quản trị viên xác nhận) — gói đã được kích hoạt. */
    PAID,
    /** Người dùng / quản trị viên huỷ đơn trước khi thanh toán. */
    CANCELLED,
    /** Đơn quá hạn thanh toán (quá {@code ORDER_TTL_HOURS} giờ) nên bị đóng. */
    EXPIRED;

    public String getLabel() {
        return switch (this) {
            case PENDING -> "Chờ thanh toán";
            case PAID -> "Đã thanh toán";
            case CANCELLED -> "Đã huỷ";
            case EXPIRED -> "Quá hạn";
        };
    }
}
