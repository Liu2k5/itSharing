package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.config.Urls;
import com.exe.itsharing.dto.task.ApplicationDto;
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

    @PostMapping("/apply/{tradePostId}")
    public void applyToTradePost(@PathVariable Long tradePostId, @RequestBody ApplicationDto applicationDto, Principal principal) {
        applicationService.apply(tradePostId, applicationDto, principal);
    }

    @PostMapping("/approve/{applicationId}")
    public void approveApplication(@PathVariable Long applicationId, @RequestBody boolean approve, Principal principal) {
        applicationService.approve(applicationId, approve, principal);
    }
}
