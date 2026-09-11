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
                        .nextStep(TradeBusinessStep.NEW)
                        .forPostOwner(true)
                        .build();


                TradeBusiness surveyOfferApplicationSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness surveyOfferApplicationApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.APPROVE_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness surveyOfferApplicationRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.REJECT_APPLICATION)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness surveyOfferTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.APPLICATION)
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
                    .forPostOwner(true)
                    .build();
                TradeBusiness surveyOfferEvidenceApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(false)
                    .build();
                TradeBusiness surveyOfferEvidenceRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SURVEY)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(false)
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

                TradeBusiness resourceOfferApplicationSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness resourceOfferApplicationApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.APPROVE_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness resourceOfferApplicationRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.REJECT_APPLICATION)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness resourceOfferEvidenceSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.APPLICATION)
                    .action(TradeBusinessAction.SEND_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                    .forPostOwner(true)
                    .build();
                TradeBusiness resourceOfferEvidenceApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(false)
                    .build();
                TradeBusiness resourceOfferEvidenceRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.RESOURCE)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(false)
                    .build();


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


                TradeBusiness supportOfferApplicationSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness supportOfferApplicationApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.APPROVE_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness supportOfferApplicationRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.REJECT_APPLICATION)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness supportOfferTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.APPLICATION)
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
                    .currentStep(TradeBusinessStep.TASK)
                    .action(TradeBusinessAction.SEND_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION_PENDING)
                    .forPostOwner(true)
                    .build();
                TradeBusiness supportOfferEvidenceApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(false)
                    .build();
                TradeBusiness supportOfferEvidenceRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.SUPPORT)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(false)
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
                TradeBusiness consultationRequestEvidenceRejected = TradeBusiness.builder()
                    .postType(TradePostType.REQUEST)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(true)
                    .build();


                TradeBusiness consultationOfferApplicationSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness consultationOfferApplicationApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.APPROVE_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness consultationOfferApplicationRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.REJECT_APPLICATION)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness consultationOfferTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.APPLICATION)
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
                    .forPostOwner(true)
                    .build();
                TradeBusiness consultationOfferEvidenceApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.APPROVE_EVIDENCE)
                    .nextStep(TradeBusinessStep.COMPLETION)
                    .forPostOwner(false)
                    .build();
                TradeBusiness consultationOfferEvidenceRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.CONSULTATION)
                    .currentStep(TradeBusinessStep.COMPLETION_PENDING)
                    .action(TradeBusinessAction.REJECT_EVIDENCE)
                    .nextStep(TradeBusinessStep.TASK)
                    .forPostOwner(false)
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


                TradeBusiness collaborationOfferApplicationSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.NEW)
                    .action(TradeBusinessAction.SEND_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION_PENDING)
                    .forPostOwner(false)
                    .build();
                TradeBusiness collaborationOfferApplicationApproved = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.APPROVE_APPLICATION)
                    .nextStep(TradeBusinessStep.APPLICATION)
                    .forPostOwner(true)
                    .build();
                TradeBusiness collaborationOfferApplicationRejected = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.APPLICATION_PENDING)
                    .action(TradeBusinessAction.REJECT_APPLICATION)
                    .nextStep(TradeBusinessStep.NEW)
                    .forPostOwner(true)
                    .build();
                TradeBusiness collaborationOfferTaskSent = TradeBusiness.builder()
                    .postType(TradePostType.OFFER)
                    .tradeType(TradeType.COLLABORATION)
                    .currentStep(TradeBusinessStep.APPLICATION)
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
                surveyOfferApplicationSent, surveyOfferApplicationApproved, surveyOfferApplicationRejected,
                surveyOfferTaskSent, surveyOfferTaskApproved, surveyOfferTaskRejected,
                surveyOfferEvidenceSent, surveyOfferEvidenceApproved, surveyOfferEvidenceRejected,
                resourceRequestApplicationSent, resourceRequestApplicationApproved, resourceRequestApplicationRejected,
                resourceRequestEvidenceSent, resourceRequestEvidenceApproved, resourceRequestEvidenceRejected,
                resourceOfferApplicationSent, resourceOfferApplicationApproved, resourceOfferApplicationRejected,
                resourceOfferEvidenceSent, resourceOfferEvidenceApproved, resourceOfferEvidenceRejected,
                supportRequestApplicationSent, supportRequestApplicationApproved, supportRequestApplicationRejected,
                supportRequestTaskSent, supportRequestTaskApproved, supportRequestTaskRejected,
                supportRequestEvidenceSent, supportRequestEvidenceApproved, supportRequestEvidenceRejected,
                supportOfferApplicationSent, supportOfferApplicationApproved, supportOfferApplicationRejected,
                supportOfferTaskSent, supportOfferTaskApproved, supportOfferTaskRejected,
                supportOfferEvidenceSent, supportOfferEvidenceApproved, supportOfferEvidenceRejected,
                consultationRequestApplicationSent, consultationRequestApplicationApproved, consultationRequestApplicationRejected,
                consultationRequestTaskSent, consultationRequestTaskApproved, consultationRequestTaskRejected,
                consultationRequestEvidenceSent, consultationRequestEvidenceApproved, consultationRequestEvidenceRejected,
                consultationOfferApplicationSent, consultationOfferApplicationApproved, consultationOfferApplicationRejected,
                consultationOfferTaskSent, consultationOfferTaskApproved, consultationOfferTaskRejected,
                consultationOfferEvidenceSent, consultationOfferEvidenceApproved, consultationOfferEvidenceRejected,
                collaborationRequestApplicationSent, collaborationRequestApplicationApproved, collaborationRequestApplicationRejected,
                collaborationRequestTaskSent, collaborationRequestTaskApproved, collaborationRequestTaskRejected,
                collaborationOfferApplicationSent, collaborationOfferApplicationApproved, collaborationOfferApplicationRejected,
                collaborationOfferTaskSent, collaborationOfferTaskApproved, collaborationOfferTaskRejected
            ));
        }
    }

    public TradeBusiness findByPostTypeAndTradeType(TradePostType postType, TradeType tradeType) {
        return tradeBusinessRepository.findByPostTypeAndTradeType(postType, tradeType);
    }

    public TradeBusinessStep getNextBusinessStep(Long tradePostId, Long tradeId, TradeBusinessAction action, Principal principal) {
        validationUtils.checkPrincipal(principal);

        log.error("....TradeId: {}, Principal: {}", tradeId, principal.getName());

        TradePost tradePost = tradePostRepository.findById(tradePostId).orElse(null);
        if (tradePost == null) {
            throw new IllegalArgumentException("Không tìm thấy bài đăng for id: " + tradePostId);
        }
        Trade trade = tradeRepository.findById(tradeId).orElse(null);
        if (trade == null) {
            throw new IllegalArgumentException("Không tìm thấy giao dịch for id: " + tradeId);
        }

        // log.error("Trade found for tradeId: {}, principal: {}: {}", tradeId, principal.getName(), trade != null ? trade.getId() : "null");
        // log.error(trade.getBusinessStep() == null ? "Current step is null" : "Current step: " + trade.getBusinessStep());

        // log.error("Next business step: " + trade.getBusinessStep() + ", action: " + action); 

        TradeBusinessStep currentStep = (trade != null) ? trade.getBusinessStep() : TradeBusinessStep.NEW;
        // TradeBusinessStep currentStep = TradeBusinessStep.TASK;
        // log.error("Getting next business step for post type: {}, trade type: {}, current step: {}, action: {}", tradePost.getPostType(), tradePost.getType(), currentStep, action);
        return tradeBusinessRepository.findByPostTypeAndTradeTypeAndCurrentStepAndAction(
                tradePost.getPostType(), tradePost.getType(), currentStep, action)
                .map(TradeBusiness::getNextStep)
                .orElseThrow(() -> new IllegalStateException("Không tìm thấy bước tiếp theo cho giao dịch #" + trade.getId()
                    + " (postType=" + tradePost.getPostType() + ", tradeType=" + tradePost.getType()
                    + ", step=" + currentStep + ", action=" + action + ")"));
    }

    public List<TradeBusinessAction> getAvailableActions(Long tradePostId, Principal principal) {
        return getAvailableActions(tradePostId, null, principal);
    }

    /**
     * Lấy danh sách hành động nghiệp vụ được phép cho một bài đăng.
     *
     * Nếu truyền tradeId, các hành động được tính theo businessStep của ĐÚNG giao dịch đó —
     * quan trọng khi chủ bài đăng có nhiều hơn 1 giao dịch (nhiều người tham gia) trên cùng
     * một bài đăng, mỗi thẻ người tham gia phải hiển thị nút theo trạng thái riêng của nó.
     * Nếu tradeId = null, dùng giao dịch đầu tiên của user hiện tại (hành vi cũ) — dùng cho
     * nút hành động ở cấp bài đăng, trước khi trade được tạo.
     */
    public List<TradeBusinessAction> getAvailableActions(Long tradePostId, Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);

        TradePost tradePost = tradePostRepository.findById(tradePostId).orElse(null);
        // Nếu bài đăng không tồn tại hoặc đã đóng, trả về danh sách rỗng
        if (tradePost == null 
            || !safeUtils.orGet(tradePost.getApproved(), Boolean.FALSE) 
            || safeUtils.orGet(tradePost.getClosed(), Boolean.TRUE)) {
            return List.of();
        }

        Trade trade = null;
        if (tradeId != null) {
            trade = tradeRepository.findById(tradeId).orElse(null);
            // Đảm bảo trade thuộc đúng bài đăng này
            if (trade != null && !tradePostId.equals(trade.getTradePost().getId())) {
                trade = null;
            }
        }

        Trade resolvedTrade = trade;
        TradeBusinessStep currentStep = safeUtils.safe(() -> resolvedTrade.getBusinessStep(), TradeBusinessStep.NEW);
        boolean isPostOwner = validationUtils.isTradePostOwner(tradePost, principal);
        return tradeBusinessRepository.findByPostTypeAndTradeTypeAndCurrentStep(
                tradePost.getPostType(), tradePost.getType(), currentStep)
                .stream()
                .filter(tb -> tb.getForPostOwner() == isPostOwner)
                .map(TradeBusiness::getAction)
                .toList();
    }

    /**
     * Trả về nextStep của một action (nếu có) tại currentStep, KHÔNG ném lỗi khi không có
     * — dùng để getPermittedActions quyết định hành động nào dẫn tới COMPLETION (để gate thanh toán).
     */
    public TradeBusinessStep nextStepIfPresent(TradePostType postType, TradeType tradeType,
                                               TradeBusinessStep currentStep, TradeBusinessAction action) {
        return tradeBusinessRepository.findByPostTypeAndTradeTypeAndCurrentStepAndAction(
                        postType, tradeType, currentStep, action)
                .map(TradeBusiness::getNextStep)
                .orElse(null);
    }

}
