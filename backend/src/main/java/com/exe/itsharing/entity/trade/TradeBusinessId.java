package com.exe.itsharing.entity.trade;

import jakarta.persistence.Embeddable;

@Embeddable
public class TradeBusinessId {
    private Long postTypeId;
    private Long typeId;
}
