package com.exe.itsharing.repository.trade;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.trade.TradeBusiness;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;

public interface TradeBusinessRepository extends JpaRepository<TradeBusiness, Long> {

    TradeBusiness findByPostTypeAndTradeType(TradePostType postType, TradeType tradeType);

}
