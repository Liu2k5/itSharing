package com.exe.itsharing.service.task;

import java.security.Principal;
import java.time.LocalDateTime;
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
import com.exe.itsharing.service.resource.ResourceService;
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
    private final ResourceService resourceService;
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
                .description(entity.getDescription())
                .resourceId(safeUtils.safe(() -> entity.getResource().getId()))
                .approved(entity.getApproved())
                .rejectedReason(entity.getRejectedReason())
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
                .resource(safeUtils.safe(() -> resourceService.findById(dto.getResourceId())))
                .approved(dto.getApproved())
                .rejectedReason(dto.getRejectedReason())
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
    public void send(Long tradePostId, Long tradeId, EvidenceDto evidenceDto, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkExists(tradePostId, tradePostRepository, "Không tìm thấy bài đăng: " + tradePostId);
        if (tradeId != null) {
            validationUtils.checkExists(tradeId, tradeRepository, "Không tìm thấy giao dịch: " + tradeId);
        }
        validationUtils.checkNotNull(evidenceDto, "EvidenceDto không được null");
        // truong hop trade chua co, kiem tra xem co vuot qua gioi han ung tuyen hay khong
        if (tradeId == null && !validationUtils.hasMoreInteractions(tradePostId)) {
            throw new IllegalArgumentException("Bài đăng đã đạt giới hạn lượt tương tác.");
        }

        TradeBusinessAction sendEvidenceAction = TradeBusinessAction.SEND_EVIDENCE;
        List<TradeBusinessAction> allowedActions = tradeService.getPermittedActions(tradePostId, tradeId, principal);
        if (!allowedActions.contains(sendEvidenceAction)) {
            throw new RuntimeException("Bạn không có quyền thực hiện hành động này");
        }

        try {
            Trade trade = tradeService.findById(tradeId);
            if (trade == null) {
                trade = tradeService.createIfYetAndReturn(tradePostId, principal);
            }

            evidenceDto.setTradeId(trade.getId());
            evidenceDto.setApproved(null);
            evidenceDto.setSubmittedAt(LocalDateTime.now());

                Evidence evidence = evidenceRepository.findByTrade_Id(trade.getId())
                    .filter(existing -> Boolean.FALSE.equals(existing.getApproved()))
                    .orElseGet(() -> toEntity(evidenceDto));
                evidence.setTrade(trade);
                evidence.setDescription(evidenceDto.getDescription());
                evidence.setResource(safeUtils.safe(() -> resourceService.findById(evidenceDto.getResourceId())));
                evidence.setApproved(null);
                evidence.setRejectedReason(null);
                evidence.setSubmittedAt(evidenceDto.getSubmittedAt());
            evidenceRepository.save(evidence);

            tradeService.updateTradeBusinessStep(
                tradePostId, 
                trade.getId(),
                sendEvidenceAction,
                principal
            );
            
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi lưu bằng chứng: " + e.getMessage(), e);
        }
    }

    @Transactional
    public void approve(Long evidenceId, Long tradeId, boolean yesOrNo, String rejectedReason, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkNotNull(tradeId, "Trade ID không được null");
        Trade trade = validationUtils.checkExists(tradeId, tradeRepository, "Không tìm thấy giao dịch: " + tradeId);

        // Bằng chứng có thể KHÔNG tồn tại (bên nộp không đính kèm tệp hoặc dữ liệu cũ).
        // Khi đó bỏ qua phần bằng chứng và chỉ chuyển bước nghiệp vụ — không báo lỗi thiếu tệp.
        Evidence evidence = (evidenceId == null || evidenceId <= 0)
                ? null
                : evidenceRepository.findById(evidenceId).orElse(null);
        if (evidence == null && evidenceId != null && evidenceId > 0) {
            log.warn("EvidenceService.approve: không tìm thấy bằng chứng #{} — bỏ qua và chỉ chuyển bước nghiệp vụ",
                    evidenceId);
        }
        if (evidence != null && (evidence.getTrade() == null || !evidence.getTrade().getId().equals(tradeId))) {
            throw new IllegalArgumentException("Giao dịch không thuộc bằng chứng này");
        }

        TradeBusinessAction approveAction = TradeBusinessAction.APPROVE_EVIDENCE;
        TradeBusinessAction rejectAction = TradeBusinessAction.REJECT_EVIDENCE;
        TradePost tradePost = validationUtils.checkNotNull(trade.getTradePost(), "Không tìm thấy bài đăng");
        List<TradeBusinessAction> allowedActions = tradeService.getPermittedActions(tradePost.getId(), tradeId, principal);
        if (!allowedActions.contains(yesOrNo ? approveAction : rejectAction)) {
            throw new RuntimeException("Bạn không có quyền thực hiện hành động này");
        }

        try {
            if (evidence != null) {
                if (yesOrNo) {
                    evidence.setApproved(true);
                    evidence.setRejectedReason(null);
                    evidenceRepository.save(evidence);
                } else {
                    evidence.setApproved(false);
                    evidence.setRejectedReason(rejectedReason);
                    // Giữ bằng chứng và tệp để hiển thị lịch sử từ chối và tái sử dụng.
                    evidenceRepository.save(evidence);
                }
            }

            tradeService.updateTradeBusinessStep(
                safeUtils.safe(() -> tradePost.getId()),
                tradeId,
                yesOrNo ? approveAction : rejectAction,
                principal
            );
        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi chấp nhận hoặc từ chối bằng chứng: " + e.getMessage());
        }
    }

    public Evidence findByTradeId(Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        validationUtils.checkExists(tradeId, tradeRepository, "Không tìm thấy giao dịch: " + tradeId);
        return evidenceRepository.findByTrade_Id(tradeId).orElse(null);
    }

    public EvidenceDto findDto(Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return toDto(findByTradeId(tradeId, principal));
    }

    public Evidence findByTradeId(Long tradeId) {
        return evidenceRepository.findByTrade_Id(tradeId).orElse(null);
    }

}
