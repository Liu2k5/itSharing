package com.exe.itsharing.dto.user;

import java.util.List;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.dto.skill.UserSkillDto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class MemberProfileDto {
    private String username;
    private String fullname;
    private ResourceDto avatar;
    private ResourceDto banner;
    /** Vai trò (ADMIN/MODERATOR/MEMBER) — để ẩn form đánh giá với hồ sơ quản trị. */
    private List<String> roles;
    private List<UserSkillDto> skills;
    /** Điểm trung bình (1 chữ số thập phân), null nếu chưa có đánh giá. */
    private Float totalRating;
    /** Tổng số lượt đánh giá mà thành viên này nhận được. */
    private long reviewCount;
    /** Số giao dịch đã hoàn thành với vai trò nhà cung cấp. */
    private long completedTasks;
}
