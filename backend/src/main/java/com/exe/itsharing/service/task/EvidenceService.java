package com.exe.itsharing.service.task;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.task.EvidenceDto;
import com.exe.itsharing.entity.task.Evidence;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.EvidenceRepository;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.util.Utils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EvidenceService implements DtoMapping<Evidence, EvidenceDto> {
    private final EvidenceRepository taskEvidenceRepository;
    private final TradeService tradeService;
    private final Utils utils;

    @Override
    public EvidenceDto toDto(Evidence entity) {
        if (entity == null) {
            return null;
        }
        return EvidenceDto.builder()
                .id(entity.getId())
                .tradeId(utils.safe(() -> entity.getTrade().getId()))
                .submittedAt(entity.getSubmittedAt())
                .build();
    }

    @Override
    public Evidence toEntity(EvidenceDto dto) {
        if (dto == null) {
            return null;
        }
        Trade trade = tradeService.findById(dto.getTradeId());

        return Evidence.builder()
                .id(dto.getId())
                .trade(trade)
                .submittedAt(dto.getSubmittedAt())
                .build();
    }

    public List<Evidence> findAll() {
        return taskEvidenceRepository.findAll();
    }

    public boolean existsByTrade_Id(Long id) {
        return taskEvidenceRepository.existsByTrade_Id(id);
    }
    
    @Transactional
    public void send(Long tradePostId, EvidenceDto evidenceDto, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("Principal cannot be null");
        }
        Evidence evidence = toEntity(evidenceDto);

        try {
            Trade trade = tradeService.createIfYetAndReturn(tradePostId, principal);
            evidence.setTrade(trade);
            evidence.setApproved(null);
            taskEvidenceRepository.save(evidence);

            tradeService.updateTradeBusinessStep(
                tradePostId, 
                TradeBusinessStep.COMPLETION_PENDING, 
                TradeBusinessAction.SEND_EVIDENCE
            );
            
        } catch (Exception e) {
            throw new RuntimeException("Loi khi luu Evidence: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void approve(Long evidenceId, boolean yesOrNo, Principal principal) {
        if (principal == null) {
            throw new RuntimeException("Unauthorized");
        }

        Evidence evidence = taskEvidenceRepository.findById(evidenceId)
                .orElseThrow(() -> new RuntimeException("Evidence not found with id: " + evidenceId));

        try {
            evidence.setApproved(yesOrNo);
            taskEvidenceRepository.save(evidence);

            tradeService.updateTradeBusinessStep(
                utils.safe(() -> evidence.getTrade().getTradePost().getId()), 
                TradeBusinessStep.COMPLETION_PENDING, 
                (yesOrNo ? TradeBusinessAction.APPROVE_EVIDENCE : TradeBusinessAction.REJECT_EVIDENCE)
            );
        } catch (Exception e) {
            throw new RuntimeException("Loi khi chap nhan/ tu choi Evidence: " + e.getMessage());
        }
    }

}
