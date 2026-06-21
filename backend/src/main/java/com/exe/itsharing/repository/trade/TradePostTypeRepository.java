package com.exe.itsharing.repository.trade;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.trade.TradePostType;

public interface TradePostTypeRepository extends JpaRepository<TradePostType, Long> {

    Optional<TradePostType> findByCode(String name);

}
