package com.exe.itsharing.service.membership;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.membership.MembershipOrderDto;
import com.exe.itsharing.dto.membership.PackageDto;
import com.exe.itsharing.entity.bank.Bank;
import com.exe.itsharing.entity.membership.MembershipOrder;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.MembershipOrderStatus;
import com.exe.itsharing.enums.NotificationUrl;
import com.exe.itsharing.enums.entity.MembershipPackage;
import com.exe.itsharing.enums.entity.Role;
import com.exe.itsharing.repository.membership.MembershipOrderRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.service.bank.BankService;
import com.exe.itsharing.service.notification.NotificationService;
import com.exe.itsharing.service.payment.PayOsService;
import com.exe.itsharing.service.payment.VietQrService;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

/**
 * NGHIỆP VỤ MUA GÓI NGƯỜI DÙNG (membership order).
 *
 * <p>Quy trình:
 * <ol>
 *   <li><b>Tạo đơn</b> ({@link #createOrder}) — người dùng chọn gói Bạc/Vàng; hệ thống tạo đơn
 *       {@code PENDING} kèm link thanh toán PayOS (khi đã cấu hình client-id/api-key/checksum-key)
 *       hoặc mã QR VietQR chuyển thẳng tới tài khoản ngân hàng của hệ thống.</li>
 *   <li><b>Xác nhận đã chuyển khoản</b> ({@link #claimPaid}) — người mua báo đã chuyển tiền;
 *       hệ thống thông báo cho toàn bộ ADMIN/MODERATOR để đối soát.</li>
 *   <li><b>Kích hoạt gói</b> ({@link #confirmPaid} hoặc webhook PayOS) — đơn chuyển {@code PAID},
 *       gói được cộng vào tài khoản (cộng dồn nếu gói cũ còn hiệu lực) và người mua nhận thông báo.</li>
 * </ol>
 *
 * <p>Chỉ ADMIN/MODERATOR được xác nhận đã nhận tiền: tiền được chuyển về tài khoản của HỆ THỐNG
 * (không phải tài khoản của người mua) nên người mua không thể tự kích hoạt gói cho mình.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class MembershipOrderService {

    private final MembershipOrderRepository orderRepository;
    private final UserRepository userRepository;
    private final BankService bankService;
    private final VietQrService vietQrService;
    private final PayOsService payOsService;
    private final NotificationService notificationService;
    private final ValidationUtils validationUtils;

    /** Đơn PENDING quá số giờ này sẽ bị coi là quá hạn thanh toán. */
    public static final int ORDER_TTL_HOURS = 24;

    /** Tài khoản nhận tiền của hệ thống khi chưa cấu hình PayOS. */
    @Value("${system.username:admin}")
    private String systemUsername;

    /** Trang quay về sau khi thanh toán PayOS thành công / bị huỷ. */
    @Value("${app.frontend.base-url:https://itsharing.io.vn}")
    private String frontendBaseUrl;

    // ─────────────────────────── Tạo đơn ───────────────────────────

    /**
     * Tạo đơn mua gói cho người dùng đang đăng nhập.
     * Nếu người dùng đã có đơn PENDING cho cùng gói thì trả lại đơn đó (tránh tạo trùng).
     */
    @Transactional
    public MembershipOrderDto createOrder(String packageCode, Principal principal) {
        validationUtils.checkPrincipal(principal, "Bạn cần đăng nhập để mua gói thành viên.");
        String username = principal.getName();
        User user = validationUtils.checkExists(username, userRepository,
                "Không tìm thấy người dùng: " + username);

        MembershipPackage pkg = MembershipPackage.fromCode(packageCode);
        if (!pkg.isPaid()) {
            throw new IllegalArgumentException(
                    "Gói " + pkg.getLabel() + " là gói miễn phí, bạn không cần mua. Hãy chọn gói Bạc hoặc Vàng.");
        }
        if (isStaff(user)) {
            throw new IllegalArgumentException(
                    "Tài khoản quản trị (ADMIN/MODERATOR) đã được dùng toàn bộ quyền lợi của gói Vàng, không cần mua gói.");
        }
        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new IllegalArgumentException(
                    "Tài khoản chưa có email — vui lòng cập nhật email trước khi mua gói.");
        }

        MembershipOrder existing = orderRepository
                .findFirstByUsernameAndMembershipPackageAndStatusOrderByIdDesc(
                        username, pkg, MembershipOrderStatus.PENDING)
                .orElse(null);
        if (existing != null && !isExpired(existing)) {
            return toDto(existing);
        }

        // Huỷ các đơn PENDING cũ (của gói khác) để mỗi người dùng chỉ có 1 đơn đang chờ.
        for (MembershipOrder pending : orderRepository
                .findByUsernameAndStatusOrderByIdDesc(username, MembershipOrderStatus.PENDING)) {
            pending.setStatus(MembershipOrderStatus.CANCELLED);
            orderRepository.save(pending);
        }

        Long orderCode = generateOrderCode();
        MembershipOrder order = MembershipOrder.builder()
                .username(username)
                .membershipPackage(pkg)
                .packageLabel(pkg.getLabel())
                .amount(pkg.getPrice())
                .durationDays(pkg.getDurationDays())
                .status(MembershipOrderStatus.PENDING)
                .orderCode(orderCode)
                .content("ITSHARING " + pkg.name() + " " + orderCode)
                .createdAt(LocalDateTime.now())
                .build();

        // Lưu trước để có id (dùng cho returnUrl của PayOS), sau đó bổ sung link thanh toán.
        try {
            order = orderRepository.save(order);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo đơn mua gói: " + e.getMessage(), e);
        }

        // 1) Ưu tiên PayOS (cổng thanh toán chuyển khoản Napas 24/7)
        boolean created = false;
        try {
            PayOsService.PayOsLinkData link = payOsService.createPaymentRequest(
                    order.getOrderCode(),
                    order.getAmount(),
                    "ITSHARING " + pkg.name(),
                    frontendBaseUrl + "/membership?status=success&orderId=" + order.getId(),
                    frontendBaseUrl + "/membership?status=cancel");
            order.setPayosLinkId(link.paymentLinkId());
            order.setCheckoutUrl(link.checkoutUrl());
            if (link.qrCode() != null && !link.qrCode().isBlank()) {
                order.setQrImageUrl(vietQrService.buildQrImageUrl(
                        link.bin(), link.accountNumber(), link.accountName(),
                        order.getAmount(), order.getContent()));
            }
            if (link.bin() != null || link.accountNumber() != null) {
                order.setBankBin(link.bin());
                order.setBankCode(link.bin());
                order.setAccountNumber(link.accountNumber());
                order.setAccountName(link.accountName());
            }
            created = true;
        } catch (Exception e) {
            log.warn("PayOS không dùng được cho đơn mua gói #{} ({}). Chuyển sang QR VietQR của hệ thống.",
                    order.getId(), e.getMessage());
        }

        // 2) Dự phòng: QR VietQR chuyển trực tiếp tới tài khoản của hệ thống
        if (!created) {
            User system = userRepository.findById(systemUsername).orElse(null);
            String accountNumber = system != null ? system.getBankAccountNumber() : null;
            if (accountNumber == null || accountNumber.isBlank()) {
                throw new IllegalArgumentException(
                        "Hệ thống chưa cấu hình tài khoản nhận tiền và PayOS chưa được cấu hình. "
                                + "Vui lòng liên hệ quản trị viên.");
            }
            Bank bank = bankService.findByBin(system.getBankBin());
            order.setBankBin(system.getBankBin());
            order.setBankCode(bank != null ? bank.getCode() : system.getBankBin());
            order.setAccountNumber(accountNumber);
            order.setAccountName(system.getBankAccountName());
            order.setQrImageUrl(vietQrService.buildQrImageUrl(
                    order.getBankCode(), accountNumber, system.getBankAccountName(),
                    order.getAmount(), order.getContent()));
        }

        try {
            MembershipOrder saved = orderRepository.save(order);
            log.info("MembershipOrderService: {} tạo đơn mua gói {} #{} ({} VND, code {})",
                    username, pkg, saved.getId(), saved.getAmount(), saved.getOrderCode());
            return toDto(saved);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi lưu đơn mua gói: " + e.getMessage(), e);
        }
    }

    /** Mã đơn hàng duy nhất (số nguyên dương) gửi sang PayOS. */
    private Long generateOrderCode() {
        for (int i = 0; i < 5; i++) {
            long code = (System.currentTimeMillis() / 1000L) * 100L
                    + ThreadLocalRandom.current().nextInt(10, 99);
            if (!orderRepository.existsByOrderCode(code)) {
                return code;
            }
        }
        throw new IllegalStateException("Không sinh được mã đơn hàng duy nhất, vui lòng thử lại.");
    }

    // ─────────────────────────── Tra cứu ───────────────────────────

    /** Đơn mua gói của người dùng hiện tại (mới nhất trước). */
    public List<MembershipOrderDto> findMine(Principal principal) {
        validationUtils.checkPrincipal(principal);
        return orderRepository.findByUsernameOrderByIdDesc(principal.getName()).stream()
                .map(this::toDto)
                .toList();
    }

    /** Danh sách đơn đang chờ thanh toán (chỉ ADMIN/MODERATOR). */
    public List<MembershipOrderDto> findPending(Principal principal) {
        validationUtils.checkAdminOrModerator(principal,
                "Bạn không có quyền xem danh sách đơn mua gói.");
        return orderRepository.findByStatusOrderByIdAsc(MembershipOrderStatus.PENDING).stream()
                .map(this::toDto)
                .toList();
    }

    /** Một đơn cụ thể: chủ đơn hoặc ADMIN/MODERATOR được xem. */
    public MembershipOrderDto findById(Long id, Principal principal) {
        validationUtils.checkPrincipal(principal);
        MembershipOrder order = validationUtils.checkExists(id, orderRepository,
                "Không tìm thấy đơn mua gói: " + id);
        if (!order.getUsername().equals(principal.getName())
                && !validationUtils.isAdminOrModerator(principal.getName())) {
            throw new IllegalArgumentException("Bạn không có quyền xem đơn mua gói này.");
        }
        return toDto(order);
    }

    // ─────────────────────────── Người mua xác nhận ───────────────────────────

    /** Người mua báo "đã chuyển khoản" → thông báo cho quản trị viên đối soát. */
    @Transactional
    public MembershipOrderDto claimPaid(Long id, String note, Principal principal) {
        validationUtils.checkPrincipal(principal, "Bạn cần đăng nhập để xác nhận thanh toán.");
        MembershipOrder order = validationUtils.checkExists(id, orderRepository,
                "Không tìm thấy đơn mua gói: " + id);
        if (!order.getUsername().equals(principal.getName())) {
            throw new IllegalArgumentException("Bạn không phải người mua của đơn này.");
        }
        if (order.getStatus() == MembershipOrderStatus.PAID) {
            throw new IllegalArgumentException("Đơn này đã được xác nhận thanh toán.");
        }
        if (order.getStatus() != MembershipOrderStatus.PENDING) {
            throw new IllegalArgumentException("Đơn này không còn ở trạng thái chờ thanh toán ("
                    + order.getStatus().getLabel() + ").");
        }

        try {
            // Đã báo chuyển khoản trước đó ⇒ chỉ cập nhật ghi chú, KHÔNG gửi lại thông báo
            // (tránh quản trị nhận trùng nhiều thông báo cho cùng một đơn khi bấm lại).
            boolean firstClaim = order.getClaimedAt() == null;
            order.setClaimedAt(LocalDateTime.now());
            order.setClaimNote(note == null || note.isBlank() ? null : note.trim());
            MembershipOrder saved = orderRepository.save(order);
            if (firstClaim) {
                notifyStaff(saved);
            }
            return toDto(saved);
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xác nhận đã chuyển khoản: " + e.getMessage(), e);
        }
    }

    private void notifyStaff(MembershipOrder order) {
        String content = "💰 " + order.getUsername() + " báo đã chuyển khoản "
                + PackageDto.formatVnd(order.getAmount()) + " cho gói " + order.getPackageLabel()
                + " (mã đơn " + order.getOrderCode() + "). Vào trang Gói thành viên để xác nhận.";
        for (User staff : userRepository.findAll()) {
            if (isStaff(staff)) {
                try {
                    notificationService.createInNewTransaction(
                            staff.getUsername(), content, NotificationUrl.MEMBERSHIP, String.valueOf(order.getId()));
                } catch (Exception e) {
                    log.warn("Không gửi được thông báo đơn mua gói #{} cho {}: {}",
                            order.getId(), staff.getUsername(), e.getMessage());
                }
            }
        }
    }

    // ─────────────────────────── Quản trị xác nhận ───────────────────────────

    /**
     * ADMIN/MODERATOR xác nhận đã nhận tiền → kích hoạt gói cho người mua.
     * Trả về DTO của đơn cùng thông tin gói sau khi kích hoạt.
     */
    @Transactional
    public MembershipOrderDto confirmPaid(Long id, Principal principal) {
        validationUtils.checkAdminOrModerator(principal,
                "Chỉ quản trị viên mới được xác nhận thanh toán đơn mua gói.");
        MembershipOrder order = validationUtils.checkExists(id, orderRepository,
                "Không tìm thấy đơn mua gói: " + id);
        return toDto(markPaidAndActivate(order, principal.getName(), null));
    }

    /** Người mua / quản trị viên huỷ một đơn đang chờ thanh toán. */
    @Transactional
    public MembershipOrderDto cancel(Long id, Principal principal) {
        validationUtils.checkPrincipal(principal, "Bạn cần đăng nhập để huỷ đơn.");
        MembershipOrder order = validationUtils.checkExists(id, orderRepository,
                "Không tìm thấy đơn mua gói: " + id);
        boolean staff = validationUtils.isAdminOrModerator(principal.getName());
        if (!staff && !order.getUsername().equals(principal.getName())) {
            throw new IllegalArgumentException("Bạn không có quyền huỷ đơn mua gói này.");
        }
        if (order.getStatus() == MembershipOrderStatus.PAID) {
            throw new IllegalArgumentException("Đơn đã thanh toán, không thể huỷ.");
        }
        try {
            order.setStatus(MembershipOrderStatus.CANCELLED);
            return toDto(orderRepository.save(order));
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi huỷ đơn mua gói: " + e.getMessage(), e);
        }
    }

    /**
     * Xử lý webhook PayOS: khớp theo {@code orderCode} và kích hoạt gói nếu thanh toán thành công.
     * Trả về DTO nếu webhook thuộc một đơn mua gói, ngược lại {@code null} (để PayOS không retry).
     */
    @Transactional
    public MembershipOrderDto handlePayOsWebhook(PayOsService.PayOsWebhook webhook) {
        if (webhook == null || webhook.orderCode() == null) {
            return null;
        }
        MembershipOrder order = orderRepository.findByOrderCode(webhook.orderCode()).orElse(null);
        if (order == null) {
            return null; // không phải đơn mua gói (có thể là Payment của giao dịch)
        }
        boolean success = "00".equals(webhook.code()) && "PAID".equalsIgnoreCase(webhook.status());
        if (!success) {
            log.info("PayOS webhook: đơn mua gói #{} chưa thanh toán (code={}, status={})",
                    order.getId(), webhook.code(), webhook.status());
            return toDto(order);
        }
        if (order.getStatus() == MembershipOrderStatus.PAID) {
            return toDto(order);
        }
        return toDto(markPaidAndActivate(order, "payos-webhook", webhook.reference()));
    }

    /** Đánh dấu PAID + kích hoạt gói + thông báo cho người mua (dùng chung cho webhook và admin). */
    private MembershipOrder markPaidAndActivate(MembershipOrder order, String confirmedBy, String reference) {
        if (order.getStatus() == MembershipOrderStatus.PAID) {
            return order;
        }
        if (order.getStatus() == MembershipOrderStatus.CANCELLED) {
            throw new IllegalArgumentException("Đơn mua gói đã bị huỷ, không thể xác nhận thanh toán.");
        }
        try {
            order.setStatus(MembershipOrderStatus.PAID);
            order.setPaidAt(LocalDateTime.now());
            order.setPaidAmount(order.getAmount());
            order.setConfirmedBy(confirmedBy);
            if (reference != null && !reference.isBlank()) {
                order.setReference(reference);
            }
            MembershipOrder saved = orderRepository.save(order);

            LocalDateTime expiresAt = activatePackage(saved);
            log.info("MembershipOrderService: đơn #{} đã PAID bởi {} — kích hoạt gói {} cho {} đến {}",
                    saved.getId(), confirmedBy, saved.getMembershipPackage(), saved.getUsername(), expiresAt);

            try {
                notificationService.createInNewTransaction(
                        saved.getUsername(),
                        "🎉 Gói " + saved.getPackageLabel() + " của bạn đã được kích hoạt"
                                + (expiresAt != null
                                        ? " đến " + expiresAt.toLocalDate().toString() : "")
                                + ". Cảm ơn bạn đã nâng cấp ITSharing!",
                        NotificationUrl.MEMBERSHIP,
                        String.valueOf(saved.getId()));
            } catch (Exception e) {
                log.warn("Không gửi được thông báo kích hoạt gói cho {}: {}", saved.getUsername(), e.getMessage());
            }
            return saved;
        } catch (IllegalArgumentException e) {
            throw e;
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi xác nhận thanh toán đơn mua gói #" + order.getId() + ": "
                    + e.getMessage(), e);
        }
    }

    /**
     * Kích hoạt gói cho người mua: đặt gói + ngày hết hạn.
     * Nếu gói cũ vẫn còn hiệu lực thì CỘNG DỒN thời hạn (không mất ngày còn lại).
     *
     * @return ngày hết hạn mới của gói
     */
    private LocalDateTime activatePackage(MembershipOrder order) {
        User user = userRepository.findById(order.getUsername()).orElse(null);
        if (user == null) {
            throw new IllegalArgumentException("Không tìm thấy người dùng: " + order.getUsername());
        }
        int days = order.getDurationDays() != null && order.getDurationDays() > 0
                ? order.getDurationDays()
                : order.getMembershipPackage().getDurationDays();
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime base = now;
        if (order.getMembershipPackage() == user.getMembershipPackage()
                && user.getPackageExpiresAt() != null
                && user.getPackageExpiresAt().isAfter(now)) {
            base = user.getPackageExpiresAt();
        }
        LocalDateTime expiresAt = base.plusDays(days);
        user.setMembershipPackage(order.getMembershipPackage());
        user.setPackageExpiresAt(expiresAt);
        userRepository.save(user);
        return expiresAt;
    }

    // ─────────────────────────── Dọn đơn quá hạn ───────────────────────────

    /**
     * Đóng các đơn PENDING đã quá {@link #ORDER_TTL_HOURS} giờ (dùng cho job định kỳ).
     *
     * @return số đơn bị đóng
     */
    @Transactional
    public int expireStaleOrders() {
        LocalDateTime deadline = LocalDateTime.now().minusHours(ORDER_TTL_HOURS);
        List<MembershipOrder> stale = orderRepository
                .findByStatusAndCreatedAtBefore(MembershipOrderStatus.PENDING, deadline);
        for (MembershipOrder order : stale) {
            order.setStatus(MembershipOrderStatus.EXPIRED);
        }
        if (!stale.isEmpty()) {
            orderRepository.saveAll(stale);
            log.info("expireStaleOrders: đã đóng {} đơn mua gói quá hạn thanh toán.", stale.size());
        }
        return stale.size();
    }

    // ─────────────────────────── Ánh xạ DTO ───────────────────────────

    private boolean isExpired(MembershipOrder order) {
        return order.getStatus() == MembershipOrderStatus.EXPIRED
                || (order.getStatus() == MembershipOrderStatus.PENDING
                        && order.getCreatedAt() != null
                        && order.getCreatedAt().isBefore(LocalDateTime.now().minusHours(ORDER_TTL_HOURS)));
    }

    private boolean isStaff(User user) {
        return user != null && user.getRole() != null
                && (user.getRole().contains(Role.ADMIN) || user.getRole().contains(Role.MODERATOR));
    }

    public MembershipOrderDto toDto(MembershipOrder order) {
        if (order == null) {
            return null;
        }
        MembershipPackage pkg = order.getMembershipPackage();
        return MembershipOrderDto.builder()
                .id(order.getId())
                .username(order.getUsername())
                .packageCode(pkg == null ? null : pkg.name())
                .packageLabel(order.getPackageLabel())
                .packageDisplayName(pkg == null ? order.getPackageLabel() : pkg.getDisplayName())
                .amount(order.getAmount())
                .amountLabel(order.getAmount() == null ? null : PackageDto.formatVnd(order.getAmount()))
                .durationDays(order.getDurationDays())
                .durationLabel(order.getDurationDays() == null ? null : order.getDurationDays() + " ngày")
                .status(order.getStatus() == null ? null : order.getStatus().name())
                .statusLabel(order.getStatus() == null ? null : order.getStatus().getLabel())
                .orderCode(order.getOrderCode())
                .checkoutUrl(order.getCheckoutUrl())
                .qrImageUrl(order.getQrImageUrl())
                .bankBin(order.getBankBin())
                .bankCode(order.getBankCode())
                .accountNumber(order.getAccountNumber())
                .accountName(order.getAccountName())
                .content(order.getContent())
                .rights(PackageDto.from(pkg))
                .claimedByBuyer(order.getClaimedAt() != null)
                .claimedAt(order.getClaimedAt())
                .claimNote(order.getClaimNote())
                .createdAt(order.getCreatedAt())
                .paidAt(order.getPaidAt())
                .confirmedBy(order.getConfirmedBy())
                .payable(order.getStatus() == MembershipOrderStatus.PENDING && !isExpired(order))
                .build();
    }
}
