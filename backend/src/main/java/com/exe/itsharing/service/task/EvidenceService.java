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
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.EvidenceRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EvidenceService implements DtoMapping<Evidence, EvidenceDto> {
    private final ValidationUtils validationUtils;
    private final EvidenceRepository evidenceRepository;
    private final TradeService tradeService;
    private final TradePostRepository tradePostRepository;
    private final SafeUtils safeUtils;

    @Override
    @Transactional
    public EvidenceDto toDto(Evidence entity) {
        if (entity == null) {
            return null;
        }
        return EvidenceDto.builder()
                .id(entity.getId())
                .tradeId(safeUtils.safe(() -> entity.getTrade().getId()))
                .submittedAt(entity.getSubmittedAt())
                .build();
    }

    @Override
    public Evidence toEntity(EvidenceDto dto) {
        if (dto == null) {
            return null;
        }
        Trade trade = tradeService.findById(safeUtils.safe(() -> dto.getTradeId()));

        return Evidence.builder()
                .id(dto.getId())
                .trade(trade)
                .submittedAt(dto.getSubmittedAt())
                .build();
    }

    public List<Evidence> findAll() {
        return evidenceRepository.findAll();
    }

    public boolean existsByTrade_Id(Long id) {
        return evidenceRepository.existsByTrade_Id(id);
    }
    
    @Transactional
    public void send(Long tradePostId, EvidenceDto evidenceDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Evidence evidence = toEntity(evidenceDto);

        try {
            Trade trade = tradeService.createIfYetAndReturn(tradePostId, principal);
            evidence.setTrade(trade);
            evidence.setApproved(null);
            evidenceRepository.save(evidence);

            TradeBusinessStep currentStep = trade.getBusinessStep();

            tradeService.updateTradeBusinessStep(
                tradePostId, 
                currentStep, 
                TradeBusinessAction.SEND_EVIDENCE
            );
            
        } catch (Exception e) {
            throw new RuntimeException("Loi khi luu Evidence: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void approve(Long evidenceId, boolean yesOrNo, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Evidence evidence = validationUtils.checkExists(
                evidenceId, evidenceRepository, "Evidence not found: " + evidenceId);

        try {
            evidence.setApproved(yesOrNo);
            evidenceRepository.save(evidence);

            TradeBusinessStep currentStep = evidence.getTrade().getBusinessStep();

            tradeService.updateTradeBusinessStep(
                safeUtils.safe(() -> evidence.getTrade().getTradePost().getId()), 
                currentStep, 
                (yesOrNo ? TradeBusinessAction.APPROVE_EVIDENCE : TradeBusinessAction.REJECT_EVIDENCE)
            );
        } catch (Exception e) {
            throw new RuntimeException("Loi khi chap nhan/ tu choi Evidence: " + e.getMessage());
        }
    }

    public List<EvidenceDto> getEvidences(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);

        Trade trade = tradeService.findByTradePost_Id(tradePostId);
        // kiem tra principal thuoc ve giao dich nay khong
        if (!trade.getFromUser().getUsername().equals(principal.getName()) && !trade.getToUser().getUsername().equals(principal.getName())) {
            throw new IllegalArgumentException("Principal is not involved in this trade");
        }
        return evidenceRepository.findByTrade_Id(trade.getId()).stream().map(this::toDto).toList();
    }

    public List<Evidence> getEvidencesByTradeId(Long tradeId) {
        return evidenceRepository.findByTrade_Id(tradeId);
    }

}
