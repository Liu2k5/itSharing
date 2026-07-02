package com.exe.itsharing.service.trade;

import java.security.Principal;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.trade.TradeDto;
import com.exe.itsharing.entity.task.ApplicationId;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradeBusiness;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.enums.entity.TradeType;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.service.task.ApplicationService;
import com.exe.itsharing.service.task.EvidenceService;
import com.exe.itsharing.service.task.TaskService;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TradeService implements DtoMapping<Trade, TradeDto> {
    private final TradeRepository tradeRepository;
    private final UserService userService;
    private final TradePostService tradePostService;
    private final ApplicationService applicationService;
    private final TaskService taskService;
    private final EvidenceService evidenceService;
    private final TradeBusinessService tradeBusinessService;
    private final Utils utils;

    @Override
    public TradeDto toDto(Trade entity) {
        if (entity == null) {
            return null;
        }
        return TradeDto.builder()
                .tradePostId(entity.getTradePost().getId())
                .fromUsername(entity.getFromUser().getUsername())
                .toUsername(entity.getToUser().getUsername())
                .businessStep(entity.getBusinessStep())
                .build();
    }

    @Override
    public Trade toEntity(TradeDto dto) {
        if (dto == null) {
            return null;
        }

        User fromUser = userService.findById(dto.getFromUsername());
        User toUser = userService.findById(dto.getToUsername());
        TradePost tradePost = tradePostService.findById(dto.getTradePostId());

        return Trade.builder()
                .id(dto.getId())
                .tradePost(tradePost)
                .fromUser(fromUser)
                .toUser(toUser)
                .businessStep(dto.getBusinessStep())
                .build();
    }

    public boolean existsById(Long tradeId) {
        return tradeRepository.existsById(tradeId);
    }

    public Trade findById(Long tradeId) {
        return tradeRepository.findById(tradeId).orElse(null);
    }

    // public TradeBusinessStep getCurrentBusinessStep(Long tradePostId, Principal principal) {
    //     if (principal == null) {
    //         throw new RuntimeException("Unauthorized");
    //     }
    //     User user = userService.findById(principal.getName());
    //     if (user == null) {
    //         throw new RuntimeException("User not found: " + principal.getName());
    //     }
    //     if (!tradePostService.existsById(tradePostId)) {
    //         throw new RuntimeException("Trade post not found: " + tradePostId);
    //     }
    //     ApplicationId applicationId = ApplicationId.builder().postId(tradePostId).username(user.getUsername()).build();
    //     if (applicationService.existsById(applicationId)) {
    //         Trade trade = tradeRepository.findByTradePost_IdAndFromUser_UsernameAndToUser_Username(
    //             tradePostId, user.getUsername(), user.getUsername()
    //         );
    //         if (trade == null) {
    //             return TradeBusinessStep.APPLICATION;
    //         }
    //         if (taskService.existsByTrade_Id(trade.getId())) {
    //             if (evidenceService.existsByTrade_Id(trade.getId())) {
    //                 return TradeBusinessStep.EVIDENCE;
    //             }
    //             return TradeBusinessStep.TASK;
    //         }
    //     }
    //     return TradeBusinessStep.NEW;
    // }

    // public TradeBusinessStep getNextBusinessStep(Trade trade) {
    //     if (trade == null) {
    //         return TradeBusinessStep.APPLICATION;
    //     }
    //     TradeBusinessStep currentStep = trade.getBusinessStep();
    //     TradePostType postType = utils.safe(() -> trade.getTradePost().getPostType());
    //     TradeType tradeType = utils.safe(() -> trade.getTradePost().getType());
    //     TradeBusiness business = tradeBusinessService.findByPostTypeAndTradeType(postType, tradeType); 
        
    //     if (currentStep == TradeBusinessStep.COMPLETE) {
    //         throw new RuntimeException("Trade is already complete");
    //     }
    //     for (int i = currentStep.ordinal() + 1; i < TradeBusinessStep.values().length; i++) {
    //         TradeBusinessStep step = TradeBusinessStep.values()[i];
    //         if (step == TradeBusinessStep.APPLICATION && business.getHasApplication() ||
    //             step == TradeBusinessStep.TASK && business.getHasTask() ||
    //             step == TradeBusinessStep.EVIDENCE && business.getHasEvidence() ||
    //             step == TradeBusinessStep.COMPLETE) {
    //             return step;
    //         }
    //     }
    //     return TradeBusinessStep.APPLICATION;
    // }

    public void save(Trade trade) {
        if (trade == null) {
            throw new IllegalArgumentException("Trade cannot be null");
        }
        tradeRepository.save(trade);
    }

    public void createTrade(Long tradePostId, String fromUsername, String toUsername) {
        TradePost tradePost = tradePostService.findById(tradePostId);
        if (tradePost == null) {
            throw new RuntimeException("Trade post not found: " + tradePostId);
        }
        User fromUser = userService.findById(fromUsername);
        User toUser = userService.findById(toUsername);
        if (fromUser == null || toUser == null) {
            throw new RuntimeException("User not found: " + fromUsername + " or " +toUsername);
        }
        TradeBusinessStep businessStep = TradeBusinessStep.APPLICATION;
        Trade trade = Trade.builder()
                .tradePost(tradePost)
                .fromUser(fromUser)
                .toUser(toUser)
                .businessStep(businessStep)
                .build();
        tradeRepository.save(trade);
    }
}
