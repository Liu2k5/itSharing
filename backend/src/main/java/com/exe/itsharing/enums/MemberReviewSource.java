package com.exe.itsharing.enums;

/**
 * Nguồn (vai trò người viết) của một đánh giá dành cho thành viên.
 *
 * <ul>
 *   <li>{@link #RENTER} — người THUÊ dịch vụ (bên thanh toán) đánh giá nhà cung cấp SAU KHI giao dịch hoàn thành.</li>
 *   <li>{@link #PROVIDER} — nhà cung cấp dịch vụ (bên nhận tiền) đánh giá người thuê sau khi giao dịch hoàn thành.</li>
 *   <li>{@link #ADMIN} — quản trị viên / người quản lý đánh giá một thành viên (không cần giao dịch).</li>
 * </ul>
 */
public enum MemberReviewSource {
    RENTER("Người thuê dịch vụ"),
    PROVIDER("Nhà cung cấp dịch vụ"),
    ADMIN("Quản trị viên");

    private final String label;

    MemberReviewSource(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    /** true nếu đánh giá xuất phát từ một giao dịch (2 bên đánh giá nhau sau khi hoàn thành). */
    public boolean isFromTrade() {
        return this == RENTER || this == PROVIDER;
    }
}
