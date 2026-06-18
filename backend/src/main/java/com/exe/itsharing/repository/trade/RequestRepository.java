package com.exe.itsharing.repository.trade;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.trade.Request;

public interface RequestRepository extends JpaRepository<Request, Long> {

}
