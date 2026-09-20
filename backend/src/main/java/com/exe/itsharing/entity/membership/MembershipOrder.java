package com.exe.itsharing.entity.membership;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.enums.MembershipOrderStatus;
import com.exe.itsharing.enums.entity.MembershipPackage;

import jakarta.persistence.Column;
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
 * ĐƠN MUA GÓI người dùng (membership order).
 *
 * <p>Luồng nghiệp vụ:
 * <ol>
 *   <li>Người dùng chọn gói Bạc / Vàng → hệ thống tạo đơn {@code PENDING} kèm link thanh
 *       toán PayOS (nếu đã cấu hình) hoặc mã QR VietQR chuyển tới tài khoản của hệ thống.</li>
 *   <li>Người dùng bấm "Tôi đã chuyển khoản" → ghi nhận {@code claimedAt} và thông báo cho
 *       quản trị viên.</li>
 *   <li>Webhook PayOS hoặc quản trị viên xác nhận → đơn chuyển {@code PAID} và gói được
 *       KÍCH HOẠT (cộng dồn thời hạn nếu gói cũ còn hiệu lực).</li>
 * </ol>
 */
@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name = "membership_order")
public class MembershipOrder implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Người mua gói. */
    private String username;

    /** Gói được mua (chỉ Bạc / Vàng). */
    @Enumerated(EnumType.STRING)
    private MembershipPackage membershipPackage;

    /** Nhãn gói tại thời điểm mua (giữ lại để hiển thị lịch sử). */
    private String packageLabel;

    /** Số tiền phải trả (VND). */
    private Long amount;

    /** Số ngày hiệu lực sẽ được cộng khi thanh toán thành công. */
    private Integer durationDays;

    @Enumerated(EnumType.STRING)
    private MembershipOrderStatus status;

    /** Mã đơn hàng duy nhất gửi sang PayOS (đồng thời dùng làm nội dung chuyển khoản). */
    private Long orderCode;

    /** Id link thanh toán PayOS. */
    private String payosLinkId;

    /** URL trang thanh toán PayOS (hosted checkout) — null nếu dùng QR VietQR. */
    @Column(length = 1000)
    private String checkoutUrl;

    /** URL ảnh mã QR (PayOS hoặc VietQR) để hiển thị cho người dùng. */
    @Column(length = 1000)
    private String qrImageUrl;

    /** Mã BIN ngân hàng nhận tiền (tài khoản của hệ thống). */
    private String bankBin;

    /** Mã viết tắt ngân hàng nhận tiền. */
    private String bankCode;

    /** Số tài khoản nhận tiền. */
    private String accountNumber;

    /** Tên chủ tài khoản nhận tiền. */
    private String accountName;

    /** Nội dung chuyển khoản (để đối soát). */
    private String content;

    /** Người dùng tự xác nhận đã chuyển khoản lúc nào (chờ quản trị viên đối soát). */
    private LocalDateTime claimedAt;

    /** Ghi chú của người mua khi xác nhận đã chuyển khoản. */
    @Column(length = 500)
    private String claimNote;

    /** Mã giao dịch tham chiếu do cổng thanh toán trả về. */
    private String reference;

    private LocalDateTime createdAt;

    /** Số tiền thực tế nhận được (nếu webhook báo khác). */
    private Long paidAmount;

    private LocalDateTime paidAt;

    /** Người/hệ thống xác nhận thanh toán (username quản trị viên hoặc "payos-webhook"). */
    private String confirmedBy;
}
