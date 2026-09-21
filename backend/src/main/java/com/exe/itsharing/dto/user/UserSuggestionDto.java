package com.exe.itsharing.dto.user;

import com.exe.itsharing.entity.user.User;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Gợi ý người dùng cho ô nhập tên đăng nhập (thêm thành viên dự án, tạo cuộc hội thoại…).
 * Chỉ chứa thông tin công khai tối thiểu — KHÔNG trả về email / ngân hàng / quyền.
 */
@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UserSuggestionDto {
    /** Tên đăng nhập (giá trị sẽ được điền vào ô nhập). */
    private String username;

    /** Họ tên đầy đủ (hiển thị kèm để người dùng dễ nhận biết). */
    private String fullname;

    /** Có ảnh đại diện hay không (FE tự lấy ảnh qua /api/user/avatar/{username}). */
    private Boolean hasAvatar;

    public static UserSuggestionDto from(User user) {
        if (user == null) {
            return null;
        }
        return UserSuggestionDto.builder()
                .username(user.getUsername())
                .fullname(user.getFullname())
                .hasAvatar(user.getAvatar() != null)
                .build();
    }
}
