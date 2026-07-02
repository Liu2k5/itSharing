package com.exe.itsharing.dto.trade;

import com.exe.itsharing.enums.TradeBusinessStep;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class TradeDto {
    private Long id;
    private Long tradePostId;
    private String fromUsername;
    private String toUsername;
    private TradeBusinessStep businessStep;
}
