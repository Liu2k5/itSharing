package com.exe.itsharing.service.trade;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.trade.TradeBusinessDto;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradeBusiness;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.trade.TradeBusinessRepository;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class TradeBusinessService implements DtoMapping<TradeBusiness, TradeBusinessDto> {
    private final TradeBusinessRepository tradeBusinessRepository;
    private final TradePostRepository tradePostRepository;
    private final TradeRepository tradeRepository;
    private final SafeUtils safeUtils;
    private final ValidationUtils validationUtils;

    @Override
    @Transactional
    public TradeBusinessDto toDto(TradeBusiness entity) {
        if (entity == null) {
            return null;
        }
        return TradeBusinessDto.builder()
                .postType(entity.getPostType())
                .tradeType(entity.getTradeType())
                .currentStep(entity.getCurrentStep())
                .action(entity.getAction())
                .nextStep(entity.getNextStep())
                .forPostOwner(entity.getForPostOwner())
                .build();
    }

    @Override
    public TradeBusiness toEntity(TradeBusinessDto dto) {
        if (dto == null) {
            return null;
        }
        return TradeBusiness.builder()
                .postType(dto.getPostType())
                .tradeType(dto.getTradeType())
                .currentStep(dto.getCurrentStep())
                .action(dto.getAction())
                .nextStep(dto.getNextStep())
                .forPostOwner(dto.getForPostOwner())
                .build();
    }

    public void init() {
        if (tradeBusinessRepository.count() == 0) {
                TradeBusiness surveyRequestEvidenceSent = TradeBusiness.builder()
                        .postType(TradePostType.REQUEST)
                        .tradeType(TradeType.SURVEY)
                        .currentStep(TradeBusinessStep.NEW)
                        .action(TradeBusinessAction.SEND_EVIDENCE)
                        .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                        .forPostOwner(false)
                        .build();
                TradeBusiness surveyRequestEvidenceApproved = TradeBusiness.builder()
                        .postType(TradePostType.REQUEST)
                        .tradeType(TradeType.SURVEY)
                        .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                        .action(TradeBusinessAction.APPROVE_EVIDENCE)
                        .nextStep(TradeBusinessStep.COMPLETION)
                        .forPostOwner(true)
                        .build();
                TradeBusiness surveyRequestEvidenceRejected = TradeBusiness.builder()
                        .postType(TradePostType.REQUEST)
                        .tradeType(TradeType.SURVEY)
                        .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                        .action(TradeBusinessAction.REJECT_EVIDENCE)
                        .nextStep(TradeBusinessStep.TASK)
                        .forPostOwner(true)
                        .build();


                TradeBusiness surveyOfferTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_TASK)
                    .nextStep(TradeBusinessStep.TASK_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness surveyOfferTaskApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.APPROVE_TASK)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(true)
                    .build();
                TradeBusiness surveyOfferTaskRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.REJECT_TASK)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness surveyOfferEvidenceSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.TASK)
                    .action(TradeBusinessAction.SEND_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness surveyOfferEvidenceApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness surveyOfferEvidenceRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(true)
                    .build();


                TradeBusiness resourceRequestApplicationSent = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness resourceRequestApplicationApproved = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.APPROVE_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness resourceRequestApplicationRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.REJECT_APPLICATION)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness resourceRequestEvidenceSent = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.APPLICATION)
                    .action(TradeBusinessAction.SEND_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness resourceRequestEvidenceApproved = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness resourceRequestEvidenceRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(true)
                    .build();


                // TradeBusiness resourceOfferComplete = TradeBusiness.builder()
                //     .postType(TradePostType.OFFER)
                //     .tradeType(TradeType.RESOURCE)
                //     .currentStep(TradeBusinessStep.NEW)
                //     .action(TradeBusinessAction.APPROVE_EVIDENCE)
                //     .build();


                TradeBusiness supportRequestApplicationSent = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness supportRequestApplicationApproved = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.APPROVE_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness supportRequestApplicationRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.REJECT_APPLICATION)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness supportRequestTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.APPLICATION)
                    .action(TradeBusinessAction.SEND_TASK)
                    .nextStep(TradeBusinessStep.TASK_PENDING)
                    .forPostOwner(true)
                    .build();
                TradeBusiness supportRequestTaskApproved = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.APPROVE_TASK)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(false)
                    .build();
                TradeBusiness supportRequestTaskRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.REJECT_TASK)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(false)
                    .build();
                TradeBusiness supportRequestEvidenceSent = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.TASK)
                    .action(TradeBusinessAction.SEND_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness supportRequestEvidenceApproved = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness supportRequestEvidenceRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(true)
                    .build();


                TradeBusiness supportOfferTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_TASK)
                    .nextStep(TradeBusinessStep.TASK_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness supportOfferTaskApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.APPROVE_TASK)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(true)
                    .build();
                TradeBusiness supportOfferTaskRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.REJECT_TASK)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness supportOfferEvidenceSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.SEND_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness supportOfferEvidenceApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness supportOfferEvidenceRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(true)
                    .build();
                    

                TradeBusiness consultationRequestApplicationSent = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness consultationRequestApplicationApproved = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.APPROVE_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness consultationRequestApplicationRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.REJECT_APPLICATION)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness consultationRequestTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.APPLICATION)
                    .action(TradeBusinessAction.SEND_TASK)
                    .nextStep(TradeBusinessStep.TASK_PENDING)
                    .forPostOwner(true)
                    .build();
                TradeBusiness consultationRequestTaskApproved = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.APPROVE_TASK)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(false)
                    .build();
                TradeBusiness consultationRequestTaskRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.REJECT_TASK)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(false)
                    .build();
                TradeBusiness consultationRequestEvidenceSent = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.TASK)
                    .action(TradeBusinessAction.SEND_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness consultationRequestEvidenceApproved = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness consultationRequestRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(true)
                    .build();


                TradeBusiness consultationOfferTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_TASK)
                    .nextStep(TradeBusinessStep.TASK_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness consultationOfferTaskApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.APPROVE_TASK)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(true)
                    .build();
                TradeBusiness consultationOfferTaskRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.REJECT_TASK)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness consultationOfferEvidenceSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.TASK_PENDING)
                    .action(TradeBusinessAction.SEND_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness consultationOfferEvidenceApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness consultationOfferEvidenceRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(true)
                    .build();


                TradeBusiness collaborationRequestApplicationSent = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness collaborationRequestApplicationApproved = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.APPROVE_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness collaborationRequestApplicationRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.REJECT_APPLICATION)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness collaborationRequestTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.APPLICATION)
                    .action(TradeBusinessAction.SEND_TASK)
                    .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                    .forPostOwner(true)
                    .build();
                TradeBusiness collaborationRequestTaskApproved = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_TASK)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(false)
                    .build();
                TradeBusiness collaborationRequestTaskRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_TASK)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(false)
                    .build();


                TradeBusiness collaborationOfferTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_TASK)
                    .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness collaborationOfferTaskApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_TASK)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness collaborationOfferTaskRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_TASK)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();




            tradeBusinessRepository.saveAll(List.of(
                surveyRequestEvidenceSent, surveyRequestEvidenceApproved, surveyRequestEvidenceRejected,
                surveyOfferTaskSent, surveyOfferTaskApproved, surveyOfferTaskRejected,
                surveyOfferEvidenceSent, surveyOfferEvidenceApproved, surveyOfferEvidenceRejected,
                resourceRequestApplicationSent, resourceRequestApplicationApproved, resourceRequestApplicationRejected,
                resourceRequestEvidenceSent, resourceRequestEvidenceApproved, resourceRequestEvidenceRejected,
                // resourceOfferComplete,
                supportRequestApplicationSent, supportRequestApplicationApproved, supportRequestApplicationRejected,
                supportRequestTaskSent, supportRequestTaskApproved, supportRequestTaskRejected,
                supportRequestEvidenceSent, supportRequestEvidenceApproved, supportRequestEvidenceRejected,
                supportOfferTaskSent, supportOfferTaskApproved, supportOfferTaskRejected,
                supportOfferEvidenceSent, supportOfferEvidenceApproved, supportOfferEvidenceRejected,
                consultationRequestApplicationSent, consultationRequestApplicationApproved, consultationRequestApplicationRejected,
                consultationRequestTaskSent, consultationRequestTaskApproved, consultationRequestTaskRejected,
                consultationRequestEvidenceSent, consultationRequestEvidenceApproved, consultationRequestRejected,
                consultationOfferTaskSent, consultationOfferTaskApproved, consultationOfferTaskRejected,
                consultationOfferEvidenceSent, consultationOfferEvidenceApproved, consultationOfferEvidenceRejected,
                collaborationRequestApplicationSent, collaborationRequestApplicationApproved, collaborationRequestApplicationRejected,
                collaborationRequestTaskSent, collaborationRequestTaskApproved, collaborationRequestTaskRejected,
                collaborationOfferTaskSent, collaborationOfferTaskApproved, collaborationOfferTaskRejected
            ));
        }
    }

    public TradeBusiness findByPostTypeAndTradeType(TradePostType postType, TradeType tradeType) {
        return tradeBusinessRepository.findByPostTypeAndTradeType(postType, tradeType);
    }

    public TradeBusinessStep getNextBusinessStep(Long tradePostId, Principal principal,
            TradeBusinessAction action) {
        validationUtils.checkPrincipal(principal);
        TradePost tradePost = validationUtils.checkExists(tradePostId, tradePostRepository, "TradePost not found: " + tradePostId);
        Trade trade = tradeRepository.findByTradePost_IdAndFromUser_Username(tradePostId, principal.getName());
        trade = (trade != null) ? trade : tradeRepository.findByTradePost_IdAndToUser_Username(tradePostId, principal.getName());

        TradeBusinessStep currentStep = (trade != null) ? trade.getBusinessStep() : TradeBusinessStep.NEW;
        log.error("Getting next business step for post type: {}, trade type: {}, current step: {}, action: {}", tradePost.getPostType(), tradePost.getType(), currentStep, action);
        return tradeBusinessRepository.findByPostTypeAndTradeTypeAndCurrentStepAndAction(
                tradePost.getPostType(), tradePost.getType(), currentStep, action)
                .map(TradeBusiness::getNextStep)
                .orElseThrow(() -> new IllegalStateException("Không tìm thấy bước tiếp theo cho bài đăng #" + tradePostId
                    + " (postType=" + tradePost.getPostType() + ", tradeType=" + tradePost.getType()
                    + ", step=" + currentStep + ", action=" + action + ")"));
    }

    public List<TradeBusinessAction> getAvailableActions(Long tradePostId, String username) {
        TradePost tradePost = validationUtils.checkExists(tradePostId, tradePostRepository, "TradePost not found: " + tradePostId);
        Trade trade = tradeRepository.findByTradePost_IdAndFromUser_Username(tradePostId, username);
        if (trade == null) {
            trade = tradeRepository.findByTradePost_IdAndToUser_Username(tradePostId, username);
        }
        TradeBusinessStep currentStep = (trade != null) ? trade.getBusinessStep() : TradeBusinessStep.NEW;
        boolean isPostOwner = tradePost.getUser().getUsername().equals(username);
        return tradeBusinessRepository.findByPostTypeAndTradeTypeAndCurrentStep(
                tradePost.getPostType(), tradePost.getType(), currentStep)
                .stream()
                .filter(tb -> tb.getForPostOwner() == null || tb.getForPostOwner() == isPostOwner)
                .map(TradeBusiness::getAction)
                .toList();
    }

}
