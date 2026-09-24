package com.exe.itsharing.dto.review;

/**
 * Dữ liệu người dùng gửi lên khi đánh giá một thành viên.
 *
 * @param rating  số sao 1–5 (bắt buộc)
 * @param comment nhận xét (tuỳ chọn, tối đa 1000 ký tự)
 */
public record MemberReviewRequest(Integer rating, String comment) {
}
