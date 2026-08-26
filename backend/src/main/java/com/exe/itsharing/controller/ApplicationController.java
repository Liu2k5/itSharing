package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.task.ApplicationDto;
import com.exe.itsharing.entity.task.ApplicationId;
import com.exe.itsharing.service.task.ApplicationService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.APPLICATION)
public class ApplicationController {
    private final ApplicationService applicationService;

    @GetMapping
    public List<ApplicationDto> getApplications(Principal principal) {
        return applicationService.findAll(principal).stream()
                .map(applicationService::toDto)
                .toList();
    }

    @GetMapping("/{tradePostId}")
    public List<ApplicationDto> getApplicationsForTradePost(@PathVariable Long tradePostId, Principal principal) {
        return applicationService.findByPost_Id(tradePostId, principal).stream()
                .map(applicationService::toDto)
                .toList();
    }

    @PostMapping("/{tradePostId}/{tradeId}")
    public void send(@PathVariable Long tradePostId, @PathVariable Long tradeId, @RequestBody ApplicationDto applicationDto, Principal principal) {
        applicationService.send(tradePostId, tradeId == 0 ? null : tradeId, applicationDto, principal);
    }

    @PostMapping("/approve/{applicationId}/{tradeId}/{yesOrNo}")
    public void approve(@PathVariable ApplicationId applicationId, @PathVariable Long tradeId, @PathVariable boolean yesOrNo,
                        @RequestParam(required = false) String rejectedReason, Principal principal) {
        applicationService.approve(applicationId, tradeId == 0 ? null : tradeId, yesOrNo, rejectedReason, principal);
    }
}
