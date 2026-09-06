package com.exe.itsharing.repository.sanction;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.sanction.Sanction;
import com.exe.itsharing.enums.entity.SanctionStatus;
import com.exe.itsharing.enums.entity.SanctionType;

public interface SanctionRepository extends JpaRepository<Sanction, Long> {
    List<Sanction> findAllByOrderByCreatedAtDescIdDesc();

    List<Sanction> findByStatusOrderByCreatedAtDescIdDesc(SanctionStatus status);

    List<Sanction> findByUser_UsernameOrderByCreatedAtDesc(String username);

    List<Sanction> findByUser_UsernameAndStatus(String username, SanctionStatus status);

    Optional<Sanction> findFirstByUser_UsernameAndTypeAndStatus(String username, SanctionType type, SanctionStatus status);
}
