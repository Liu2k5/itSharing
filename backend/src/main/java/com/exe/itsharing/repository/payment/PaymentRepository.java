package com.exe.itsharing.repository.payment;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.payment.Payment;
import com.exe.itsharing.enums.PaymentStatus;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Optional<Payment> findByTradeId(Long tradeId);

    Optional<Payment> findByPayosOrderCode(Long payosOrderCode);

    List<Payment> findByFromUsernameOrderByCreatedAtDesc(String username);

    List<Payment> findByToUsernameOrderByCreatedAtDesc(String username);

    List<Payment> findByStatus(PaymentStatus status);
}
