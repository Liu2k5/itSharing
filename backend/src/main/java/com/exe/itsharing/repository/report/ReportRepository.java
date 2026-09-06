package com.exe.itsharing.repository.report;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.exe.itsharing.entity.report.Report;
import com.exe.itsharing.enums.entity.ReportContentType;
import com.exe.itsharing.enums.entity.ReportStatus;

public interface ReportRepository extends JpaRepository<Report, Long> {
    List<Report> findAllByOrderByCreatedAtDescIdDesc();

    List<Report> findByStatusOrderByCreatedAtDescIdDesc(ReportStatus status);

    long countByStatus(ReportStatus status);

    boolean existsByReporterUsernameAndContentTypeAndContentIdAndStatus(
            String reporterUsername,
            ReportContentType contentType,
            Long contentId,
            ReportStatus status);
}
