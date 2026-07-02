package com.exe.itsharing.dto.trade;

import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;

import lombok.Builder;
import lombok.Getter;

@Builder
@Getter
public class TradeBusinessDto {
    private TradePostType postType;
    private TradeType tradeType;
    private TradeBusinessStep currentStep;
    private TradeBusinessAction action;
    private TradeBusinessStep nextStep;
}
