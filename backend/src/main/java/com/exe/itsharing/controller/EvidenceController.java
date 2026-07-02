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
import com.exe.itsharing.dto.task.EvidenceDto;
import com.exe.itsharing.service.task.EvidenceService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping(Urls.API + Urls.EVIDENCE)
public class EvidenceController {
    private final EvidenceService evidenceService;

    @GetMapping
    public List<EvidenceDto> getEvidences() {
        return evidenceService.findAll().stream().map(evidenceService::toDto).toList();
    }

    @PostMapping("/{tradeId}")
    public void submit(@PathVariable Long tradeId, @RequestBody EvidenceDto evidenceDto, Principal principal) {
        evidenceService.submit(tradeId, evidenceDto, principal);
    }
}
