package com.exe.itsharing.service.task;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.task.EvidenceDto;
import com.exe.itsharing.entity.task.Evidence;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.task.EvidenceRepository;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.util.Utils;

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

    public void submit(Long tradeId, EvidenceDto evidenceDto, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("Principal cannot be null");
        }
        Evidence evidence = toEntity(evidenceDto);

        Trade trade = tradeService.findById(tradeId);
        if (trade == null) {
            throw new IllegalArgumentException("Trade not found with id: " + tradeId);
        }
        evidence.setTrade(trade);
        taskEvidenceRepository.save(evidence);
    }

    public boolean existsByTrade_Id(Long id) {
        return taskEvidenceRepository.existsByTrade_Id(id);
    }

}
