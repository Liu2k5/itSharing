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

    @GetMapping("/{tradePostId}")
    public List<EvidenceDto> getEvidences(@PathVariable Long tradePostId, Principal principal) {
        return evidenceService.getEvidences(tradePostId, principal);
    }

    @PostMapping("/{tradePostId}/{tradeId}")
    public void send(@PathVariable Long tradePostId, @PathVariable Long tradeId, @RequestBody EvidenceDto evidenceDto, Principal principal) {
        evidenceService.send(tradePostId, tradeId == 0 ? null : tradeId, evidenceDto, principal);
    }

    @PostMapping("/approve/{evidenceId}/{tradeId}/{yesOrNo}")
    public void approve(@PathVariable Long evidenceId, @PathVariable Long tradeId, @PathVariable boolean yesOrNo, Principal principal) {
        evidenceService.approve(evidenceId, tradeId == 0 ? null : tradeId, yesOrNo, principal);
    }
}
