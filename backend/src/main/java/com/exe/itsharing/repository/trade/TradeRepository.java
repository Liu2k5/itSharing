package com.exe.itsharing.repository.trade;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.trade.Trade;

public interface TradeRepository extends JpaRepository<Trade, Long> {

}
