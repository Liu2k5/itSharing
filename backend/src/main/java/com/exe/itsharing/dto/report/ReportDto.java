package com.exe.itsharing.dto.report;

import java.time.LocalDateTime;

import com.exe.itsharing.enums.entity.ReportContentType;
import com.exe.itsharing.enums.entity.ReportStatus;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Builder
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class ReportDto {
    private Long id;
    private String reporterUsername;
    private ReportContentType contentType;
    private Long contentId;
    private String contentSnapshot;
    private String targetUrl;
    private String targetUsername;
    private String reason;
    private String note;
    private ReportStatus status;
    private String handledByUsername;
    private LocalDateTime createdAt;
    private LocalDateTime resolvedAt;
}
