package com.exe.itsharing.entity.review;

import java.io.Serializable;
import java.time.LocalDateTime;

import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.MemberReviewSource;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Đánh giá một THÀNH VIÊN (số sao + nhận xét).
 *
 * <p>Hai nguồn đánh giá:
 * <ul>
 *   <li>{@link MemberReviewSource#TRADE}: người thuê dịch vụ (bên thanh toán của trade) đánh giá
 *       nhà cung cấp (bên nhận tiền) sau khi giao dịch đạt bước COMPLETION — mỗi giao dịch chỉ
 *       được đánh giá một lần bởi chính người thuê (ràng buộc duy nhất trade + reviewer).</li>
 *   <li>{@link MemberReviewSource#ADMIN}: ADMIN/MODERATOR đánh giá một thành viên, không gắn giao dịch.</li>
 * </ul>
 *
 * <p>Đánh giá thuộc về NGƯỜI ĐƯỢC ĐÁNH GIÁ (target) — chính họ không có API nào để sửa/xoá;
 * điểm trung bình được tính lại từ bảng này khi hiển thị hồ sơ.
 */
@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
@Table(name = "member_review", uniqueConstraints = @UniqueConstraint(
        name = "uq_member_review_trade_reviewer",
        columnNames = { "trade_id", "reviewer_username" }))
public class MemberReview implements Serializable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Người được đánh giá. */
    @ManyToOne
    @JoinColumn(name = "target_username", nullable = false)
    private User target;

    /** Người viết đánh giá (người thuê dịch vụ hoặc quản trị viên). */
    @ManyToOne
    @JoinColumn(name = "reviewer_username", nullable = false)
    private User reviewer;

    @Enumerated(EnumType.STRING)
    private MemberReviewSource source;

    /** Giao dịch được đánh giá (null với đánh giá của quản trị viên). */
    @ManyToOne
    @JoinColumn(name = "trade_id")
    private Trade trade;

    /** Số sao 1–5. */
    private Integer rating;

    @Column(length = 1000)
    private String comment;

    private LocalDateTime createdAt;
}
