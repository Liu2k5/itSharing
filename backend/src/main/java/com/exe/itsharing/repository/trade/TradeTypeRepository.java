package com.exe.itsharing.repository.trade;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.trade.TradeType;

public interface TradeTypeRepository extends JpaRepository<TradeType, Long> {

    Optional<TradeType> findByCode(String name);

}
