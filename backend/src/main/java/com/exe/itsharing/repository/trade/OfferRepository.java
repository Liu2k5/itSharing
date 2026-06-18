package com.exe.itsharing.repository.trade;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.trade.Offer;

public interface OfferRepository extends JpaRepository<Offer, Long> {

}
