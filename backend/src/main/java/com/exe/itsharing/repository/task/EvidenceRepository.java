package com.exe.itsharing.repository.task;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import com.exe.itsharing.entity.task.Evidence;

public interface EvidenceRepository extends JpaRepository<Evidence, Long> {

    List<Evidence> findByPost_Id(Long id);

    List<Evidence> findByPost_IdAndSubmitter_Username(Long id, String username);

}
