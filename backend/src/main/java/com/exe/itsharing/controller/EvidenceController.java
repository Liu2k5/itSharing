package com.exe.itsharing.controller;

import java.security.Principal;
import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.exe.itsharing.dto.task.EvidenceDto;
import com.exe.itsharing.service.task.EvidenceService;

import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/evidence")
public class EvidenceController {
    private final EvidenceService evidenceService;

    @PostMapping("/{tradePostId}")
    public void submitEvidence(@PathVariable Long tradePostId, @RequestBody EvidenceDto evidence, Principal principal) {
        evidenceService.submit(tradePostId, evidence, principal);
    }

    @GetMapping("/{tradePostId}")
    public List<EvidenceDto> getEvidenceForPost(@PathVariable Long tradePostId, Principal principal) {
        return evidenceService.findByPost_Id(tradePostId, principal);
    }
}
