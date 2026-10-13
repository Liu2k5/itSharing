package com.exe.itsharing.dto.stats;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * Số liệu thống kê CÔNG KHAI hiển thị ở đầu trang giới thiệu.
 * Khách chưa đăng nhập vẫn xem được nên DTO chỉ chứa số lượng, không có thông tin cá nhân.
 */
@Builder
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class PublicStatsDto {
    /** Tổng số thành viên (toàn bộ tài khoản người dùng). */
    private long totalMembers;
    /** Số bài "Yêu cầu" đã được tạo (postType = REQUEST). */
    private long totalRequests;
    /** Số bài "Cung cấp dịch vụ" đã được tạo (postType = OFFER). */
    private long totalOffers;
    /** Số giao dịch đã hoàn thành (businessStep = COMPLETION). */
    private long completedTrades;
}
