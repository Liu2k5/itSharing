package com.exe.itsharing.service.complaint;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.complaint.ComplaintDto;
import com.exe.itsharing.entity.complaint.Complaint;
import com.exe.itsharing.entity.message.Conversation;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.complaint.ComplaintRepository;
import com.exe.itsharing.service.message.MessageService;
import com.exe.itsharing.service.trade.TradeService;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ComplaintService implements DtoMapping<Complaint, ComplaintDto> {
    private final ComplaintRepository complaintRepository;
    private final TradeService tradeService;
    private final MessageService messageService;
    private final Utils utils;

    @Override
    public ComplaintDto toDto(Complaint entity) {
        if (entity == null) {
            return null;
        }

        Conversation conversation = entity.getConversation();
        return ComplaintDto.builder()
                .id(entity.getId())
                .tradeId(utils.safe(() -> entity.getTrade().getId()))
                .status(entity.getStatus())
                .conversationId(utils.safe(() -> conversation.getId()))
                .build();
    }

    @Override
    public Complaint toEntity(ComplaintDto dto) {
        if (dto == null) {
            return null;
        }

        Trade trade = tradeService.findById(dto.getTradeId());
        return Complaint.builder()
                .id(dto.getId())
                .trade(trade)
                .status(dto.getStatus())
                .build();
    }

    public List<Complaint> findAll() {
        return complaintRepository.findAll();
    }

    public void create(ComplaintDto complaintDto, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("Unauthorised");
        }
        Complaint complaint = toEntity(complaintDto);
        complaintRepository.save(complaint);
    }

    public void update(Long complaintId, ComplaintDto complaintDto, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("Unauthorised");
        }
        Complaint complaint = toEntity(complaintDto);
        complaintRepository.save(complaint);
    }

    public void delete(Long complaintId, Principal principal) {
        if (principal == null) {
            throw new IllegalArgumentException("Unauthorised");
        }
        complaintRepository.deleteById(complaintId);
    }

    public Complaint findById(Long complaintId) {
        return complaintRepository.findById(complaintId)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found"));
    }
}
