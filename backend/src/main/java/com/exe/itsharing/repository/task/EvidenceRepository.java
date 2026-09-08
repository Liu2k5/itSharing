package com.exe.itsharing.repository.task;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.task.Evidence;

public interface EvidenceRepository extends JpaRepository<Evidence, Long> {

    boolean existsByTrade_Id(Long id);

    Optional<Evidence> findByTrade_Id(Long tradeId);

    /** Bằng chứng tham chiếu tới tài nguyên (để set null khi xóa resource). */
    List<Evidence> findByResource_Id(Long resourceId);

}
