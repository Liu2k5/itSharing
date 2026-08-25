package com.exe.itsharing.event;

import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * Sự kiện phát ra khi business step của một Trade thay đổi
 * (gửi/duyệt/từ chối application, task, evidence...).
 * Listener sẽ dựa vào sự kiện này để tạo Notification tương ứng.
 */
@Getter
@AllArgsConstructor
public class TradeBusinessStepChangedEvent {
    private final Long tradePostId;
    private final Long tradeId;
    private final TradeBusinessAction action;
    private final TradeBusinessStep nextStep;
    private final String actorUsername;
}
