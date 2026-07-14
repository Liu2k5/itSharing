package com.exe.itsharing.service.task;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.task.EvidenceDto;
import com.exe.itsharing.entity.task.Evidence;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.EvidenceRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.resource.ResourceRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.service.FileStorageService;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class EvidenceService implements DtoMapping<Evidence, EvidenceDto> {
    private final ValidationUtils validationUtils;
    private final EvidenceRepository evidenceRepository;
    private final TradeService tradeService;
    private final TradePostRepository tradePostRepository;
    private final TradeRepository tradeRepository;
    private final FileStorageService fileStorageService;
    private final ResourceRepository resourceRepository;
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
                .postId(safeUtils.safe(() -> entity.getTrade().getTradePost().getId()))
                .description(entity.getDescription())
                .approved(entity.getApproved())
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
                .description(dto.getDescription())
                .approved(dto.getApproved())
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
    public void send(Long tradePostId, EvidenceDto evidenceDto, String username1, String username2, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Evidence evidence = toEntity(evidenceDto);

        if (!validationUtils.hasMoreInteractions(tradePostId)) {
            throw new IllegalArgumentException("Trade post has reached its application limit.");
        }

        try {
            Trade trade = tradeService.createIfYetAndReturn(tradePostId, principal);
            evidence.setTrade(trade);
            evidence.setApproved(null);
            evidenceRepository.save(evidence);

            tradeService.updateTradeBusinessStep(
                tradePostId, 
                TradeBusinessAction.SEND_EVIDENCE,
                username1,
                username2,
                principal
            );
            
        } catch (Exception e) {
            throw new RuntimeException("Loi khi luu Evidence: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void approve(Long evidenceId, boolean yesOrNo, String username1, String username2, Principal principal) {
        validationUtils.checkPrincipal(principal);
        Evidence evidence = validationUtils.checkExists(
                evidenceId, evidenceRepository, "Evidence not found: " + evidenceId);

        try {
            if (yesOrNo) {
                evidence.setApproved(true);
                evidenceRepository.save(evidence);
            } else {
                if (evidence.getResource() != null) {
                    for (var resource : evidence.getResource()) {
                        String bucket = resource.getBucket().name();
                        String key = resource.getKey();
                        try {
                            fileStorageService.delete(bucket, key);
                        } catch (Exception ex) {
                            log.warn("Could not delete resource {} from S3: {}", resource.getId(), ex.getMessage());
                        }
                        resourceRepository.delete(resource);
                    }
                }
                evidenceRepository.delete(evidence);
            }

            tradeService.updateTradeBusinessStep(
                safeUtils.safe(() -> evidence.getTrade().getTradePost().getId()), 
                (yesOrNo ? TradeBusinessAction.APPROVE_EVIDENCE : TradeBusinessAction.REJECT_EVIDENCE),
                username1,
                username2,
                principal
            );
        } catch (Exception e) {
            throw new RuntimeException("Loi khi chap nhan/ tu choi Evidence: " + e.getMessage());
        }
    }

    public List<EvidenceDto> getEvidences(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);

        Trade trade = tradeRepository.findByTradePost_IdAndFromUser_Username(tradePostId, principal.getName()).getFirst();
        if (trade == null) {
            trade = tradeRepository.findByTradePost_IdAndToUser_Username(tradePostId, principal.getName()).getFirst();
        }
        if (trade == null) {
            throw new IllegalArgumentException("Principal is not involved in any trade for this post");
        }
        return evidenceRepository.findByTrade_Id(trade.getId()).stream().map(this::toDto).toList();
    }

    public List<Evidence> getEvidencesByTradeId(Long tradeId) {
        return evidenceRepository.findByTrade_Id(tradeId);
    }

}
