package com.exe.itsharing.dto.user;

import java.time.LocalDateTime;
import java.util.List;

import com.exe.itsharing.dto.resource.ResourceDto;
import com.exe.itsharing.enums.entity.Permission;
import com.exe.itsharing.enums.entity.Role;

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
public class UserDto {
    private String username;
    private String fullname;
    private String email;
    private ResourceDto avatar;
    private ResourceDto banner;
    private String password;
    private Boolean enabled;
    private String bankBin;
    private String bankAccountNumber;
    private String bankAccountName;
    private Boolean bankVerified;
    private LocalDateTime createdAt;
    private List<Role> roles;
    private List<Permission> permissions;

    /** Gói người dùng hiệu lực: FREE | SILVER | GOLD. */
    private String packageCode;
    /** Nhãn gói hiển thị: "Miễn phí" / "Bạc" / "Vàng". */
    private String packageLabel;
    /** Ngày hết hạn gói trả phí (null với gói Free). */
    private LocalDateTime packageExpiresAt;
}
