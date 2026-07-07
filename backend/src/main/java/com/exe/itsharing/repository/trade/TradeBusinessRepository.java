package com.exe.itsharing.repository.trade;

import java.util.Collection;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.trade.TradeBusiness;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;

public interface TradeBusinessRepository extends JpaRepository<TradeBusiness, Long> {

    TradeBusiness findByPostTypeAndTradeType(TradePostType postType, TradeType tradeType);

    Optional<TradeBusiness> findByPostTypeAndTradeTypeAndCurrentStepAndAction(TradePostType postType, TradeType type,
            TradeBusinessStep currentStep, TradeBusinessAction action);

    Collection<TradeBusiness> findByPostTypeAndTradeTypeAndCurrentStep(TradePostType postType, TradeType type,
            TradeBusinessStep currentStep);

}
