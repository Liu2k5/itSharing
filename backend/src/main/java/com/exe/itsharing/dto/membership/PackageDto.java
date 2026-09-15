package com.exe.itsharing.dto.membership;

import com.exe.itsharing.enums.entity.MembershipPackage;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Thông tin 1 gói người dùng (giá, thời hạn, mọi hạn mức) để hiển thị bảng so sánh/nâng cấp. */
@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PackageDto {
    /** FREE | SILVER | GOLD */
    private String code;
    private String label;
    private String displayName;
    private long price;
    /** Chuỗi giá đã định dạng, ví dụ "249.000đ" hoặc "Miễn phí". */
    private String priceLabel;
    private int durationDays;
    /** Chuỗi thời hạn, ví dụ "180 ngày". */
    private String durationLabel;
    private boolean paid;

    private long maxTransactionValue;
    private long monthlyTransactionValue;
    private int activeTransactions;
    private int tradePostsPerMonth;
    private int forumPostsPerMonth;
    /** true = bài đăng không cần chờ duyệt. */
    private boolean autoApprove;
    /** Nhãn trạng thái duyệt: "Chờ duyệt" / "Không cần chờ". */
    private String moderationLabel;

    private long maxFileSizeMb;
    private long totalStorageMb;
    private long downloadPerMonthMb;
    private String maxFileSizeLabel;
    private String totalStorageLabel;
    private String downloadPerMonthLabel;

    private String supportLevel;

    public static PackageDto from(MembershipPackage pkg) {
        if (pkg == null) {
            return null;
        }
        return PackageDto.builder()
                .code(pkg.name())
                .label(pkg.getLabel())
                .displayName(pkg.getDisplayName())
                .price(pkg.getPrice())
                .priceLabel(pkg.getPrice() <= 0 ? "Miễn phí" : formatVnd(pkg.getPrice()))
                .durationDays(pkg.getDurationDays())
                .durationLabel(pkg.getDurationDays() <= 0 ? "Không giới hạn" : pkg.getDurationDays() + " ngày")
                .paid(pkg.isPaid())
                .maxTransactionValue(pkg.getMaxTransactionValue())
                .monthlyTransactionValue(pkg.getMonthlyTransactionValue())
                .activeTransactions(pkg.getActiveTransactions())
                .tradePostsPerMonth(pkg.getTradePostsPerMonth())
                .forumPostsPerMonth(pkg.getForumPostsPerMonth())
                .autoApprove(pkg.isAutoApprove())
                .moderationLabel(pkg.isAutoApprove() ? "Không cần chờ" : "Chờ duyệt")
                .maxFileSizeMb(pkg.getMaxFileSizeMb())
                .totalStorageMb(pkg.getTotalStorageMb())
                .downloadPerMonthMb(pkg.getDownloadPerMonthMb())
                .maxFileSizeLabel(MembershipPackage.formatMb(pkg.getMaxFileSizeMb()))
                .totalStorageLabel(MembershipPackage.formatMb(pkg.getTotalStorageMb()))
                .downloadPerMonthLabel(MembershipPackage.formatMb(pkg.getDownloadPerMonthMb()))
                .supportLevel(pkg.getSupportLevel())
                .build();
    }

    /** Định dạng tiền VND theo quy ước của dự án: 1.000.000đ */
    public static String formatVnd(long amount) {
        return String.format("%,d", amount).replace(',', '.') + "đ";
    }
}
