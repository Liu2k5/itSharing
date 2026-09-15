package com.exe.itsharing.enums.entity;

/**
 * Các GÓI NGƯỜI DÙNG (membership) của vai trò MEMBER — nguồn dữ liệu DUY NHẤT cho
 * giá, thời hạn và mọi hạn mức (quota) của từng gói.
 *
 * <p>Quy ước đơn vị: tiền = VND, dung lượng = MB (1 GB = 1024 MB, 1 TB = 1 048 576 MB).
 *
 * <table>
 *   <caption>Bảng so sánh 3 gói</caption>
 *   <tr><th>Quyền lợi</th><th>FREE</th><th>SILVER (Bạc)</th><th>GOLD (Vàng)</th></tr>
 *   <tr><td>Giá</td><td>0đ</td><td>249.000đ / 180 ngày</td><td>799.000đ / 365 ngày</td></tr>
 *   <tr><td>Giá trị tối đa mỗi giao dịch</td><td>500.000đ</td><td>5.000.000đ</td><td>50.000.000đ</td></tr>
 *   <tr><td>Tổng giá trị giao dịch / tháng</td><td>1 triệu</td><td>20 triệu</td><td>200 triệu</td></tr>
 *   <tr><td>Số giao dịch đang thực hiện</td><td>2</td><td>10</td><td>30</td></tr>
 *   <tr><td>Bài giao dịch / tháng</td><td>5</td><td>30</td><td>100</td></tr>
 *   <tr><td>Bài diễn đàn / tháng</td><td>10</td><td>50</td><td>200</td></tr>
 *   <tr><td>Duyệt bài giao dịch / diễn đàn</td><td>Chờ duyệt</td><td>Không cần chờ</td><td>Không cần chờ</td></tr>
 *   <tr><td>File tối đa</td><td>500 MB</td><td>4 GB</td><td>10 GB</td></tr>
 *   <tr><td>Tổng storage</td><td>5 GB</td><td>30 GB</td><td>200 GB</td></tr>
 *   <tr><td>Download / tháng</td><td>20 GB</td><td>150 GB</td><td>1 TB</td></tr>
 *   <tr><td>Hỗ trợ</td><td>Cơ bản</td><td>Ưu tiên</td><td>Ưu tiên cao</td></tr>
 * </table>
 */
public enum MembershipPackage {

    /** 🆓 Gói miễn phí (mặc định cho mọi MEMBER). */
    FREE("Miễn phí", "🆓 Free", 0L, 0,
            500_000L, 1_000_000L,
            2, 5, 10,
            false, 500, 5_120, 20_480,
            "Cơ bản"),

    /** 🥈 Gói Bạc — 249.000đ / 180 ngày. */
    SILVER("Bạc", "🥈 Bạc", 249_000L, 180,
            5_000_000L, 20_000_000L,
            10, 30, 50,
            true, 4_096, 30_720, 153_600,
            "Ưu tiên"),

    /** 🥇 Gói Vàng — 799.000đ / 365 ngày. */
    GOLD("Vàng", "🥇 Vàng", 799_000L, 365,
            50_000_000L, 200_000_000L,
            30, 100, 200,
            true, 10_240, 204_800, 1_048_576,
            "Ưu tiên cao");

    private final String label;
    private final String displayName;
    private final long price;
    private final int durationDays;
    /** Giá trị tối đa của MỘT giao dịch (VND). */
    private final long maxTransactionValue;
    /** Tổng giá trị giao dịch tối đa trong 1 tháng (VND). */
    private final long monthlyTransactionValue;
    /** Số giao dịch được phép ĐANG thực hiện (chưa hoàn tất) cùng lúc. */
    private final int activeTransactions;
    /** Số bài đăng giao dịch tối đa mỗi tháng. */
    private final int tradePostsPerMonth;
    /** Số bài diễn đàn tối đa mỗi tháng. */
    private final int forumPostsPerMonth;
    /** true = bài đăng KHÔNG cần chờ duyệt (được duyệt tự động). */
    private final boolean autoApprove;
    /** Dung lượng tối đa của MỘT tệp tải lên (MB). */
    private final long maxFileSizeMb;
    /** Tổng dung lượng lưu trữ của người dùng (MB). */
    private final long totalStorageMb;
    /** Dung lượng được tải xuống mỗi tháng (MB). */
    private final long downloadPerMonthMb;
    /** Mức hỗ trợ hiển thị cho người dùng. */
    private final String supportLevel;

    MembershipPackage(String label, String displayName, long price, int durationDays,
            long maxTransactionValue, long monthlyTransactionValue,
            int activeTransactions, int tradePostsPerMonth, int forumPostsPerMonth,
            boolean autoApprove, long maxFileSizeMb, long totalStorageMb, long downloadPerMonthMb,
            String supportLevel) {
        this.label = label;
        this.displayName = displayName;
        this.price = price;
        this.durationDays = durationDays;
        this.maxTransactionValue = maxTransactionValue;
        this.monthlyTransactionValue = monthlyTransactionValue;
        this.activeTransactions = activeTransactions;
        this.tradePostsPerMonth = tradePostsPerMonth;
        this.forumPostsPerMonth = forumPostsPerMonth;
        this.autoApprove = autoApprove;
        this.maxFileSizeMb = maxFileSizeMb;
        this.totalStorageMb = totalStorageMb;
        this.downloadPerMonthMb = downloadPerMonthMb;
        this.supportLevel = supportLevel;
    }

    public String getLabel() {
        return label;
    }

    public String getDisplayName() {
        return displayName;
    }

    public long getPrice() {
        return price;
    }

    public int getDurationDays() {
        return durationDays;
    }

    public long getMaxTransactionValue() {
        return maxTransactionValue;
    }

    public long getMonthlyTransactionValue() {
        return monthlyTransactionValue;
    }

    public int getActiveTransactions() {
        return activeTransactions;
    }

    public int getTradePostsPerMonth() {
        return tradePostsPerMonth;
    }

    public int getForumPostsPerMonth() {
        return forumPostsPerMonth;
    }

    public boolean isAutoApprove() {
        return autoApprove;
    }

    public long getMaxFileSizeMb() {
        return maxFileSizeMb;
    }

    public long getTotalStorageMb() {
        return totalStorageMb;
    }

    public long getDownloadPerMonthMb() {
        return downloadPerMonthMb;
    }

    public String getSupportLevel() {
        return supportLevel;
    }

    /** Gói có thu phí (dùng để biết người dùng đã nâng cấp hay chưa). */
    public boolean isPaid() {
        return this != FREE;
    }

    /** Danh sách 2 gói cao cấp (Bạc, Vàng) — dùng cho bảng giá / nâng cấp. */
    public static java.util.List<MembershipPackage> premiumPackages() {
        return java.util.List.of(SILVER, GOLD);
    }

    /** Chuyển chuỗi (không phân biệt hoa/thường, chấp nhận "BẠC"/"VÀNG") thành enum. */
    public static MembershipPackage fromCode(String code) {
        if (code == null || code.isBlank()) {
            throw new IllegalArgumentException("Mã gói không được để trống");
        }
        String normalized = code.trim().toUpperCase();
        return switch (normalized) {
            case "FREE", "MIENPHI", "MIỄN PHÍ", "MIEN_PHI" -> FREE;
            case "SILVER", "BAC", "BẠC" -> SILVER;
            case "GOLD", "VANG", "VÀNG" -> GOLD;
            default -> {
                try {
                    yield MembershipPackage.valueOf(normalized);
                } catch (IllegalArgumentException e) {
                    throw new IllegalArgumentException("Gói không hợp lệ: " + code
                            + " (chỉ nhận FREE, SILVER, GOLD)");
                }
            }
        };
    }

    /** Hiển thị dung lượng: 500 MB, 4 GB, 1 TB… */
    public static String formatMb(long mb) {
        if (mb >= 1_048_576) {
            long tb = mb / 1_048_576;
            long rem = mb % 1_048_576;
            return rem == 0 ? tb + " TB" : String.format("%.1f TB", mb / 1_048_576.0);
        }
        if (mb >= 1_024) {
            long gb = mb / 1_024;
            long rem = mb % 1_024;
            return rem == 0 ? gb + " GB" : String.format("%.1f GB", mb / 1_024.0);
        }
        return mb + " MB";
    }
}
