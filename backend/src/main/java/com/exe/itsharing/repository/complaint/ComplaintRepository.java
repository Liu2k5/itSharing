package com.exe.itsharing.repository.complaint;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.complaint.Complaint;

public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    Optional<Complaint> findById(Long id);

    boolean existsByConversation_Id(Long id);
}
