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
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ComplaintService implements DtoMapping<Complaint, ComplaintDto> {
    private final ValidationUtils validationUtils;
    private final ComplaintRepository complaintRepository;
    private final TradeService tradeService;
    private final MessageService messageService;
    private final SafeUtils safeUtils;

    @Override
    @Transactional
    public ComplaintDto toDto(Complaint entity) {
        if (entity == null) {
            return null;
        }

        Conversation conversation = entity.getConversation();
        return ComplaintDto.builder()
                .id(entity.getId())
                .tradeId(safeUtils.safe(() -> entity.getTrade().getId()))
                .status(entity.getStatus())
                .conversationId(safeUtils.safe(() -> conversation.getId()))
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

    @Transactional
    public void create(ComplaintDto complaintDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkNotNull(complaintDto, "Dữ liệu khiếu nại không được để trống");
        Complaint complaint = toEntity(complaintDto);
        validationUtils.checkNotNull(complaint.getTrade(), "Không tìm thấy giao dịch: " + complaintDto.getTradeId());
        complaint.setId(null);
        complaintRepository.save(complaint);
    }

    @Transactional
    public void update(Long complaintId, ComplaintDto complaintDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkNotNull(complaintDto, "Dữ liệu khiếu nại không được để trống");
        validationUtils.checkExists(complaintId, complaintRepository, "Complaint not found: " + complaintId);
        Complaint complaint = toEntity(complaintDto);
        validationUtils.checkNotNull(complaint.getTrade(), "Không tìm thấy giao dịch: " + complaintDto.getTradeId());
        complaint.setId(complaintId);
        complaintRepository.save(complaint);
    }

    @Transactional
    public void delete(Long complaintId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkExists(complaintId, complaintRepository, "Complaint not found: " + complaintId);
        complaintRepository.deleteById(complaintId);
    }

    public Complaint findById(Long complaintId) {
        return validationUtils.checkExists(complaintId, complaintRepository, "Khong tìm thấy khiếu nại: " + complaintId);
    }

    @Transactional
    public List<ComplaintDto> getComplaints() {
        return complaintRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }
}
