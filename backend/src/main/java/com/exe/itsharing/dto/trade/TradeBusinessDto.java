package com.exe.itsharing.dto.trade;

import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;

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
public class TradeBusinessDto {
    private TradePostType postType;
    private TradeType tradeType;
    private TradeBusinessStep currentStep;
    private TradeBusinessAction action;
    private TradeBusinessStep nextStep;
    private Boolean forPostOwner;
}
