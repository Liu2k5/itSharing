package com.exe.itsharing.repository.trade;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.trade.Trade;

public interface TradeRepository extends JpaRepository<Trade, Long> {

    Trade findByTradePost_IdAndFromUser_UsernameAndToUser_Username(Long tradePostId, String username, String username2);

    Trade findByTradePost_Id(Long tradePostId);

}
