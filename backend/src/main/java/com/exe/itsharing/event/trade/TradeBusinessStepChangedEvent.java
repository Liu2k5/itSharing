package com.exe.itsharing.event.trade;

import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;

/**
 * Sự kiện phát ra khi business step của một Trade thay đổi
 * (gửi/duyệt/từ chối application, task, evidence...).
 * Listener sẽ dựa vào sự kiện này để tạo Notification tương ứng.
 */
public record TradeBusinessStepChangedEvent (
    Long tradePostId,
    Long tradeId,
    TradeBusinessAction action,
    TradeBusinessStep nextStep,
    String actorUsername
) {
}
