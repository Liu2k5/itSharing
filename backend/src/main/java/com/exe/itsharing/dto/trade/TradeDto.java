package com.exe.itsharing.dto.trade;

import com.exe.itsharing.enums.TradeBusinessStep;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Builder
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TradeDto {
    private Long id;
    private Long tradePostId;
    private String fromUsername;
    private String toUsername;
    private TradeBusinessStep businessStep;
}
