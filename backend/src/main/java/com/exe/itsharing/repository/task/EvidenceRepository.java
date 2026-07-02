package com.exe.itsharing.repository.task;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.task.Evidence;

public interface EvidenceRepository extends JpaRepository<Evidence, Long> {

    boolean existsByTrade_Id(Long id);

}
