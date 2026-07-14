package com.exe.itsharing.repository.task;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.task.Evidence;

public interface EvidenceRepository extends JpaRepository<Evidence, Long> {

    boolean existsByTrade_Id(Long id);

    List<Evidence> findByTrade_Id(Long tradeId);

}
