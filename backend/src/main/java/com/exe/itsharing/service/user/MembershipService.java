package com.exe.itsharing.service.user;

import java.security.Principal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.membership.MembershipSummaryDto;
import com.exe.itsharing.dto.membership.PackageDto;
import com.exe.itsharing.entity.resource.Resource;
import com.exe.itsharing.entity.resource.ResourceDownload;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.MembershipPackage;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.repository.forum.ForumPostRepository;
import com.exe.itsharing.repository.resource.ResourceDownloadRepository;
import com.exe.itsharing.repository.resource.ResourceRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * Quản lý GÓI NGƯỜI DÙNG (FREE / Bạc / Vàng) và áp mọi HẠN MỨC của vai trò MEMBER.
 *
 * <p>Quy tắc chung:
 * <ul>
 *   <li>MODERATOR / ADMIN <b>không bị giới hạn</b> (coi như gói GOLD và luôn được duyệt tự động).</li>
 *   <li>MEMBER dùng hạn mức của gói hiện tại; gói trả phí hết hạn ⇒ tự động hạ về FREE.</li>
 *   <li>Mọi hàm {@code checkXxx} ném {@link IllegalArgumentException} với thông báo tiếng Việt
 *       nêu rõ gói hiện tại + hạn mức + mức đang dùng (GlobalExceptionAdvice trả về 400 {message}).</li>
 * </ul>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MembershipService {

    private final UserRepository userRepository;
    private final TradePostRepository tradePostRepository;
    private final ForumPostRepository forumPostRepository;
    private final TradeRepository tradeRepository;
    private final ResourceRepository resourceRepository;
    private final ResourceDownloadRepository resourceDownloadRepository;
    private final ValidationUtils validationUtils;

    private static final long MB_BYTES = 1024L * 1024L;

    // ─────────────────────────── Gói hiện tại ───────────────────────────

    /** Nhân viên (MODERATOR/ADMIN) không bị giới hạn. */
    public boolean isStaff(User user) {
        if (user == null || user.getRole() == null) {
            return false;
        }
        return user.getRole().contains(Role.ADMIN) || user.getRole().contains(Role.MODERATOR);
    }

    /** Gói hiệu lực của người dùng: nhân viên = GOLD; gói trả phí hết hạn = FREE. */
    public MembershipPackage effectivePackage(User user) {
        if (isStaff(user)) {
            return MembershipPackage.GOLD;
        }
        MembershipPackage pkg = user == null || user.getMembershipPackage() == null
                ? MembershipPackage.FREE
                : user.getMembershipPackage();
        if (pkg.isPaid() && user.getPackageExpiresAt() != null
                && user.getPackageExpiresAt().isBefore(LocalDateTime.now())) {
            return MembershipPackage.FREE;
        }
        return pkg;
    }

    public MembershipPackage effectivePackage(String username) {
        return effectivePackage(findUser(username));
    }

    /** true = bài đăng của người này KHÔNG cần chờ duyệt (nhân viên hoặc gói Bạc/Vàng). */
    public boolean canAutoApprove(String username) {
        User user = findUser(username);
        return isStaff(user) || effectivePackage(user).isAutoApprove();
    }

    /** Gói có hết hạn hay không (để hiển thị cảnh báo "đã hết hạn"). */
    public boolean isExpired(User user) {
        return !isStaff(user)
                && user != null
                && user.getMembershipPackage() != null
                && user.getMembershipPackage().isPaid()
                && user.getPackageExpiresAt() != null
                && user.getPackageExpiresAt().isBefore(LocalDateTime.now());
    }

    private User findUser(String username) {
        if (username == null) {
            return null;
        }
        return userRepository.findById(username).orElse(null);
    }

    // ─────────────────────────── Mức sử dụng ───────────────────────────

    private static LocalDateTime startOfMonth() {
        return LocalDate.now().withDayOfMonth(1).atStartOfDay();
    }

    public long usedTradePostsThisMonth(String username) {
        return tradePostRepository.countByUser_UsernameAndCreatedAtGreaterThanEqual(username, startOfMonth());
    }

    public long usedForumPostsThisMonth(String username) {
        return forumPostRepository.countByAuthor_UsernameAndCreatedAtGreaterThanEqual(username, startOfMonth());
    }

    public long usedActiveTransactions(String username) {
        return tradeRepository.countActiveByUsername(username, TradeBusinessStep.COMPLETION);
    }

    public long usedMonthlyTransactionValue(String username) {
        Long sum = tradeRepository.sumMonthlyValueByPayer(username, startOfMonth());
        return sum == null ? 0L : sum;
    }

    public long usedStorageMb(String username) {
        Long size = resourceRepository.sumSizeByOwnerUsername(username);
        return toMb(size == null ? 0L : size);
    }

    public long usedDownloadMbThisMonth(String username) {
        Long size = resourceDownloadRepository.sumDownloadedSizeByUsername(username, startOfMonth());
        return toMb(size == null ? 0L : size);
    }

    private static long toMb(long bytes) {
        return bytes <= 0 ? 0 : (bytes + MB_BYTES - 1) / MB_BYTES;
    }

    // ─────────────────────────── Các lệnh kiểm tra ───────────────────────────

    /** Hạn mức: số bài giao dịch đăng trong tháng. */
    public void checkTradePostQuota(String username) {
        User user = findUser(username);
        if (isStaff(user)) {
            return;
        }
        MembershipPackage pkg = effectivePackage(user);
        long used = usedTradePostsThisMonth(username);
        if (used >= pkg.getTradePostsPerMonth()) {
            throw new IllegalArgumentException("Gói " + pkg.getLabel() + " chỉ cho phép đăng "
                    + pkg.getTradePostsPerMonth() + " bài giao dịch mỗi tháng (bạn đã dùng " + used
                    + " bài). Hãy nâng cấp gói để đăng thêm.");
        }
    }

    /** Hạn mức: số bài diễn đàn đăng trong tháng. */
    public void checkForumPostQuota(String username) {
        User user = findUser(username);
        if (isStaff(user)) {
            return;
        }
        MembershipPackage pkg = effectivePackage(user);
        long used = usedForumPostsThisMonth(username);
        if (used >= pkg.getForumPostsPerMonth()) {
            throw new IllegalArgumentException("Gói " + pkg.getLabel() + " chỉ cho phép đăng "
                    + pkg.getForumPostsPerMonth() + " bài diễn đàn mỗi tháng (bạn đã dùng " + used
                    + " bài). Hãy nâng cấp gói để đăng thêm.");
        }
    }

    /** Hạn mức: giá trị tối đa của MỘT giao dịch. */
    public void checkMaxTransactionValue(String username, Long price) {
        if (price == null || price <= 0) {
            return;
        }
        User user = findUser(username);
        if (isStaff(user)) {
            return;
        }
        MembershipPackage pkg = effectivePackage(user);
        if (price > pkg.getMaxTransactionValue()) {
            throw new IllegalArgumentException("Gói " + pkg.getLabel() + " chỉ cho phép giao dịch tối đa "
                    + PackageDto.formatVnd(pkg.getMaxTransactionValue()) + " mỗi giao dịch (giao dịch này "
                    + PackageDto.formatVnd(price) + "). Hãy nâng cấp gói để giao dịch giá trị lớn hơn.");
        }
    }

    /** Hạn mức: tổng giá trị giao dịch trong tháng (cộng thêm giao dịch mới). */
    public void checkMonthlyTransactionValue(String username, Long addAmount) {
        if (addAmount == null || addAmount <= 0) {
            return;
        }
        User user = findUser(username);
        if (isStaff(user)) {
            return;
        }
        MembershipPackage pkg = effectivePackage(user);
        long used = usedMonthlyTransactionValue(username);
        if (used + addAmount > pkg.getMonthlyTransactionValue()) {
            throw new IllegalArgumentException("Gói " + pkg.getLabel() + " cho phép tổng giá trị giao dịch tối đa "
                    + PackageDto.formatVnd(pkg.getMonthlyTransactionValue()) + " mỗi tháng. Đã dùng "
                    + PackageDto.formatVnd(used) + ", giao dịch này thêm " + PackageDto.formatVnd(addAmount)
                    + " → vượt hạn mức. Hãy nâng cấp gói để giao dịch thêm.");
        }
    }

    /** Hạn mức: số giao dịch ĐANG thực hiện (chưa hoàn tất) cùng lúc. */
    public void checkActiveTransactions(String username) {
        User user = findUser(username);
        if (isStaff(user)) {
            return;
        }
        MembershipPackage pkg = effectivePackage(user);
        long used = usedActiveTransactions(username);
        if (used >= pkg.getActiveTransactions()) {
            throw new IllegalArgumentException("Gói " + pkg.getLabel() + " chỉ cho phép "
                    + pkg.getActiveTransactions() + " giao dịch đang thực hiện cùng lúc (hiện có " + used
                    + "). Hãy hoàn tất giao dịch cũ hoặc nâng cấp gói.");
        }
    }

    /** Hạn mức: dung lượng tối đa của MỘT tệp tải lên. */
    public void checkFileSize(String username, long fileSizeBytes) {
        if (fileSizeBytes <= 0) {
            return;
        }
        User user = findUser(username);
        if (isStaff(user)) {
            return;
        }
        MembershipPackage pkg = effectivePackage(user);
        long maxBytes = pkg.getMaxFileSizeMb() * MB_BYTES;
        if (fileSizeBytes > maxBytes) {
            throw new IllegalArgumentException("Gói " + pkg.getLabel() + " chỉ cho phép tệp tối đa "
                    + MembershipPackage.formatMb(pkg.getMaxFileSizeMb()) + " mỗi lần tải lên (tệp của bạn: "
                    + MembershipPackage.formatMb(toMb(fileSizeBytes)) + "). Hãy nâng cấp gói để tải tệp lớn hơn.");
        }
    }

    /** Hạn mức: tổng dung lượng lưu trữ (cộng thêm tệp sắp tải lên). */
    public void checkTotalStorage(String username, long addBytes) {
        User user = findUser(username);
        if (isStaff(user)) {
            return;
        }
        MembershipPackage pkg = effectivePackage(user);
        long usedMb = usedStorageMb(username);
        long addMb = toMb(Math.max(addBytes, 0));
        if (usedMb + addMb > pkg.getTotalStorageMb()) {
            throw new IllegalArgumentException("Gói " + pkg.getLabel() + " cho phép tổng dung lượng lưu trữ "
                    + MembershipPackage.formatMb(pkg.getTotalStorageMb()) + ". Đã dùng "
                    + MembershipPackage.formatMb(usedMb) + ", tệp này thêm " + MembershipPackage.formatMb(addMb)
                    + " → vượt hạn mức. Hãy nâng cấp gói hoặc xóa bớt tệp cũ.");
        }
    }

    /** Hạn mức: dung lượng tải xuống trong tháng (cộng thêm lần tải này). */
    public void checkDownloadQuota(String username, long addBytes) {
        User user = findUser(username);
        if (isStaff(user)) {
            return;
        }
        MembershipPackage pkg = effectivePackage(user);
        long usedMb = usedDownloadMbThisMonth(username);
        long addMb = toMb(Math.max(addBytes, 0));
        if (usedMb + addMb > pkg.getDownloadPerMonthMb()) {
            throw new IllegalArgumentException("Gói " + pkg.getLabel() + " cho phép tải xuống "
                    + MembershipPackage.formatMb(pkg.getDownloadPerMonthMb()) + " mỗi tháng. Đã dùng "
                    + MembershipPackage.formatMb(usedMb) + ", lần này thêm " + MembershipPackage.formatMb(addMb)
                    + " → vượt hạn mức. Hãy nâng cấp gói để tải thêm.");
        }
    }

    /** Ghi nhận một lượt tải xuống để tính hạn mức theo tháng. */
    @Transactional
    public void recordDownload(String username, Resource resource) {
        if (username == null || resource == null) {
            return;
        }
        User user = findUser(username);
        if (user == null) {
            return;
        }
        try {
            resourceDownloadRepository.save(ResourceDownload.builder()
                    .resource(resource)
                    .user(user)
                    .downloadedAt(LocalDateTime.now())
                    .build());
        } catch (RuntimeException e) {
            // Không chặn việc tải tệp chỉ vì lỗi ghi log lượt tải
            log.warn("Không ghi được lượt tải resource #{} của {}: {}", resource.getId(), username, e.getMessage());
        }
    }

    // ─────────────────────────── API cho UI ───────────────────────────

    /** Tổng hợp gói hiện tại + hạn mức + mức sử dụng của người dùng đang đăng nhập. */
    public MembershipSummaryDto summary(Principal principal) {
        validationUtils.checkPrincipal(principal);
        User user = validationUtils.checkExists(principal.getName(), userRepository,
                "Không tìm thấy người dùng: " + principal.getName());
        return buildSummary(user);
    }

    /** Tổng hợp gói hiện tại + hạn mức + mức sử dụng của một người dùng bất kỳ (Admin/Moderator xem). */
    public MembershipSummaryDto summaryForUser(String username) {
        User user = validationUtils.checkExists(username, userRepository,
                "Không tìm thấy người dùng: " + username);
        return buildSummary(user);
    }

    private MembershipSummaryDto buildSummary(User user) {
        MembershipPackage pkg = effectivePackage(user);
        boolean staff = isStaff(user);
        String username = user.getUsername();
        long monthlyValue = usedMonthlyTransactionValue(username);
        long storageMb = usedStorageMb(username);
        long downloadMb = usedDownloadMbThisMonth(username);

        return MembershipSummaryDto.builder()
                .username(username)
                .packageCode(pkg.name())
                .packageLabel(pkg.getLabel())
                .packageDisplayName(pkg.getDisplayName())
                .priceLabel(PackageDto.formatVnd(pkg.getPrice()))
                .durationLabel(pkg.getDurationDays() <= 0 ? "Không giới hạn" : pkg.getDurationDays() + " ngày")
                .supportLevel(pkg.getSupportLevel())
                .autoApprove(staff || pkg.isAutoApprove())
                .moderationLabel((staff || pkg.isAutoApprove()) ? "Không cần chờ" : "Chờ duyệt")
                .expiresAt(user.getPackageExpiresAt())
                .expired(isExpired(user))
                .unlimited(staff)
                .limits(PackageDto.from(pkg))
                .usage(MembershipSummaryDto.Usage.builder()
                        .tradePostsThisMonth(usedTradePostsThisMonth(username))
                        .forumPostsThisMonth(usedForumPostsThisMonth(username))
                        .activeTransactions(usedActiveTransactions(username))
                        .monthlyTransactionValue(monthlyValue)
                        .monthlyTransactionValueLabel(PackageDto.formatVnd(monthlyValue))
                        .storageUsedMb(storageMb)
                        .storageUsedLabel(MembershipPackage.formatMb(storageMb))
                        .downloadThisMonthMb(downloadMb)
                        .downloadThisMonthLabel(MembershipPackage.formatMb(downloadMb))
                        .build())
                .upgradeOptions(MembershipPackage.premiumPackages().stream()
                        .map(PackageDto::from)
                        .toList())
                .build();
    }

    /** 3 gói (Free/Bạc/Vàng) — phục vụ bảng so sánh & trang nâng cấp. */
    public List<PackageDto> listPackages() {
        return java.util.Arrays.stream(MembershipPackage.values())
                .map(PackageDto::from)
                .toList();
    }

    /** Admin/Moderator gán gói cho một người dùng (durationDays ≤ 0 ⇒ dùng thời hạn mặc định của gói). */
    @Transactional
    public User setPackage(String username, String packageCode, Integer durationDays, Principal principal) {
        validationUtils.checkAdminOrModerator(principal, "Bạn không có quyền quản lý gói người dùng");
        User user = validationUtils.checkExists(username, userRepository,
                "Không tìm thấy người dùng: " + username);
        MembershipPackage pkg = MembershipPackage.fromCode(packageCode);

        user.setMembershipPackage(pkg);
        if (pkg.isPaid()) {
            int days = durationDays != null && durationDays > 0 ? durationDays : pkg.getDurationDays();
            user.setPackageExpiresAt(LocalDateTime.now().plusDays(days));
        } else {
            user.setPackageExpiresAt(null);
        }
        try {
            User saved = userRepository.save(user);
            log.info("MembershipService: {} đã đặt gói {} cho {}", principal.getName(), pkg, username);
            return saved;
        } catch (RuntimeException e) {
            throw new RuntimeException("Lỗi khi cập nhật gói người dùng: " + e.getMessage(), e);
        }
    }

    /** Nhãn gói để hiển thị nhanh ở các màn hình khác (ví dụ trong DTO người dùng). */
    public String packageLabel(User user) {
        return effectivePackage(user).getLabel();
    }
}
