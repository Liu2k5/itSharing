package com.exe.itsharing.dto.trade;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class TradeDto {
    private Long id;
    private String fromUsername;
    private String toUsername;
    private Long tradePostId;
}
