package com.exe.itsharing.entity.trade;

import jakarta.persistence.Embeddable;

@Embeddable
public class TradePostResourceId {
    private Long tradePostId;
    private Long resourceId;
}
