package com.exe.itsharing.repository.trade;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.trade.Trade;

public interface TradeRepository extends JpaRepository<Trade, Long> {

    Optional<Trade> findByTradePost_IdAndFromUser_UsernameAndToUser_Username(Long tradePostId, String username, String username2);

    Trade findByTradePost_IdAndFromUser_Username(Long tradePostId, String username);

    List<Trade> findAllByTradePost_IdAndFromUser_Username(Long tradePostId, String username);

    Trade findByTradePost_IdAndToUser_Username(Long tradePostId, String name);

    List<Trade> findAllByTradePost_IdAndToUser_Username(Long tradePostId, String currentUsername);

}
