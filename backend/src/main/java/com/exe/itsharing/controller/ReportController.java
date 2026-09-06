package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.report.ReportDto;
import com.exe.itsharing.enums.entity.ReportStatus;
import com.exe.itsharing.service.report.ReportService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.REPORT)
public class ReportController {
    private final ReportService reportService;

    /** GET /api/report?status=PENDING — danh sách báo cáo (Moderator/Admin). */
    @GetMapping
    public List<ReportDto> list(@RequestParam(required = false) ReportStatus status, Principal principal) {
        return reportService.list(status, principal);
    }

    /** POST /api/report — thành viên tố cáo nội dung. */
    @PostMapping
    public ReportDto create(@RequestBody ReportDto dto, Principal principal) {
        return reportService.create(dto, principal);
    }

    /** PUT /api/report/{id} — Moderator/Admin xử lý báo cáo. */
    @PutMapping("/{reportId}")
    public ReportDto updateStatus(@PathVariable Long reportId, @RequestBody ReportDto dto, Principal principal) {
        return reportService.handle(reportId, dto.getStatus(), principal);
    }
}
