package com.exe.itsharing.dto.membership;

import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Tổng hợp gói hiện tại của người dùng: thông tin gói + hạn mức + mức sử dụng hiện tại.
 * Dùng cho trang "Gói thành viên" (hiển thị tiến độ dùng/tháng và lời mời nâng cấp).
 */
@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MembershipSummaryDto {
    private String username;
    private String packageCode;
    private String packageLabel;
    private String packageDisplayName;
    private String priceLabel;
    private String durationLabel;
    private String supportLevel;
    private boolean autoApprove;
    private String moderationLabel;
    /** Ngày hết hạn gói trả phí (null với gói FREE). */
    private LocalDateTime expiresAt;
    /** true = gói đã hết hạn và hệ thống đang áp hạn mức FREE. */
    private boolean expired;
    /** Nhân viên (MODERATOR/ADMIN) không bị giới hạn. */
    private boolean unlimited;

    /** Hạn mức của gói hiện tại. */
    private PackageDto limits;

    /** Mức sử dụng hiện tại. */
    private Usage usage;

    /** Danh sách gói để nâng cấp (Bạc, Vàng). */
    private List<PackageDto> upgradeOptions;

    @Builder
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    public static class Usage {
        /** Số bài giao dịch đã đăng trong tháng này. */
        private long tradePostsThisMonth;
        /** Số bài diễn đàn đã đăng trong tháng này. */
        private long forumPostsThisMonth;
        /** Số giao dịch đang thực hiện (chưa hoàn tất). */
        private long activeTransactions;
        /** Tổng giá trị giao dịch trong tháng này (VND). */
        private long monthlyTransactionValue;
        private String monthlyTransactionValueLabel;
        /** Dung lượng đã dùng (MB) + nhãn hiển thị. */
        private long storageUsedMb;
        private String storageUsedLabel;
        /** Dung lượng đã tải xuống trong tháng (MB) + nhãn hiển thị. */
        private long downloadThisMonthMb;
        private String downloadThisMonthLabel;
    }
}
