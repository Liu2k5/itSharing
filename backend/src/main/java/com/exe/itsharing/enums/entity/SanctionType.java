package com.exe.itsharing.enums.entity;

/**
 * Các hình thức xử phạt người dùng vi phạm.
 */
public enum SanctionType {
    /** Cảnh cáo (ghi nhận, không chặn hành động) */
    WARNING,
    /** Cấm đăng trade post */
    BAN_TRADE_POST,
    /** Cấm gửi tin nhắn */
    BAN_MESSAGE,
    /** Cấm đăng bài diễn đàn */
    BAN_FORUM_POST,
    /** Cấm bình luận */
    BAN_COMMENT,
    /** Khóa tài khoản tạm thời 7 ngày */
    TEMP_LOCK,
    /** Vô hiệu hóa tài khoản vĩnh viễn */
    DISABLE_ACCOUNT
}
