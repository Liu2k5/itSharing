package com.exe.itsharing.repository.user;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.user.BudgetHistory;

public interface BudgetHistoryRepository extends JpaRepository<BudgetHistory, Long> {
    List<BudgetHistory> findByUser_UsernameOrderByCreatedAtDesc(String username);

    List<BudgetHistory> findAllByOrderByCreatedAtDesc();
}
