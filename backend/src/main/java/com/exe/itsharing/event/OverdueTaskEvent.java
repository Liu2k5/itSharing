package com.exe.itsharing.event;

/**
 * Sự kiện phát ra khi một Task quá hạn (overdue=true) hoặc sắp đến hạn (overdue=false).
 */
public record OverdueTaskEvent(
    Long tradePostId,
    Long tradeId,
    boolean overdue
) {
}
