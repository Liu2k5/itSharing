package com.exe.itsharing.repository.bank;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.bank.Bank;

public interface BankRepository extends JpaRepository<Bank, String> {
    List<Bank> findAllByOrderByShortNameAsc();

    boolean existsByBin(String bin);
}
