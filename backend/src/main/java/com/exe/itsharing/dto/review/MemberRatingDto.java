package com.exe.itsharing.dto.review;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Điểm đánh giá tổng hợp của một thành viên (hiển thị trên trang cá nhân). */
@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MemberRatingDto {
    private String username;

    /** Điểm trung bình (1 chữ số thập phân); null khi chưa có đánh giá nào. */
    private Float totalRating;

    /** Tổng số lượt đánh giá. */
    private long reviewCount;

    /** Số giao dịch đã hoàn thành với vai trò nhà cung cấp (bên nhận tiền). */
    private long completedTasks;
}
