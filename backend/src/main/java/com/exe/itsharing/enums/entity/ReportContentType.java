package com.exe.itsharing.enums.entity;

/**
 * Loại nội dung có thể bị tố cáo (Report).
 * Chỉ lưu contentType + contentId dạng tổng quát để không phụ thuộc bảng.
 */
public enum ReportContentType {
    TRADE,
    TRADE_POST,
    MESSAGE,
    FORUM_POST,
    COMMENT
}
