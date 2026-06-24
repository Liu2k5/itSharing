package com.exe.itsharing.entity.trade;

import com.google.auto.value.AutoValue.Builder;

import jakarta.persistence.Embeddable;

@Embeddable
@Builder
public class TradeBusinessId {
    private Long postTypeId;
    private Long typeId;
}
