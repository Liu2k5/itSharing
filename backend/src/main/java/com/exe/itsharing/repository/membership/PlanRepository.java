package com.exe.itsharing.repository.membership;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.membership.Plan;

public interface PlanRepository extends JpaRepository<Plan, Long> {
    Optional<Plan> findByCode(String name);

}
