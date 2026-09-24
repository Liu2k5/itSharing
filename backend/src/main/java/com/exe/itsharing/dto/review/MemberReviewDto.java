package com.exe.itsharing.dto.review;

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Một đánh giá (số sao + nhận xét) dành cho một thành viên. */
@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MemberReviewDto {
    private Long id;

    /** Thành viên được đánh giá. */
    private String targetUsername;
    private String targetFullname;

    /** Người viết đánh giá. */
    private String reviewerUsername;
    private String reviewerFullname;
    private boolean reviewerHasAvatar;
    /** Người viết đánh giá có phải ADMIN/MODERATOR không (để hiển thị huy hiệu). */
    private boolean staffReviewer;

    /** TRADE | ADMIN + nhãn tiếng Việt ("Người thuê dịch vụ" / "Quản trị viên"). */
    private String source;
    private String sourceLabel;

    private Integer rating;
    private String comment;

    /** Giao dịch liên quan (null với đánh giá của quản trị viên). */
    private Long tradeId;
    private Long tradePostId;
    private String tradePostTitle;

    private LocalDateTime createdAt;
}
