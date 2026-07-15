package com.exe.itsharing.service.trade;

import java.security.Principal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.trade.TradeDto;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.enums.TradeBusinessAction;
import com.exe.itsharing.enums.TradeBusinessStep;
import com.exe.itsharing.enums.entity.TradePostType;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.trade.TradePostRepository;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.repository.user.UserRepository;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.SafeUtils;
import com.exe.itsharing.util.ValidationUtils;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class TradeService implements DtoMapping<Trade, TradeDto> {
    private final TradeRepository tradeRepository;
    private final UserService userService;
    private final ValidationUtils validationUtils;
    private final TradeBusinessService tradeBusinessService;
    private final TradePostRepository tradePostRepository;
    private final UserRepository userRepository;
    private final SafeUtils safeUtils;

    @Override
    @Transactional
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
        TradePost tradePost = tradePostRepository.findById(dto.getTradePostId()).orElse(null);

        return Trade.builder()
                .id(dto.getId())
                .tradePost(tradePost)
                .fromUser(fromUser)
                .toUser(toUser)
                .businessStep(dto.getBusinessStep())
                .build();
    }

    public boolean existsById(Long tradeId) {
        if (tradeId == null) {
            return false;
        }
        return tradeRepository.existsById(tradeId);
    }

    public Trade findById(Long tradeId) {
        if (tradeId == null) {
            return null;
        }
        return tradeRepository.findById(tradeId).orElse(null);
    }

    @Transactional
    public void save(Trade trade) {
        validationUtils.checkNotNull(trade, "Trade");
        tradeRepository.save(trade);
    }

    @Transactional
    public Trade createIfYetAndReturn(Long tradePostId, Principal principal) {
        TradePost tradePost = validationUtils.checkExists(
                tradePostId, tradePostRepository, "TradePost not found: " + tradePostId);

        String postUser = tradePost.getUser().getUsername();
        String principalUsername = principal.getName();
        TradePostType postType = tradePost.getPostType();

        String fromUsername = postType == TradePostType.REQUEST ? postUser : principalUsername;
        String toUsername = postType == TradePostType.REQUEST ? principalUsername : postUser;

        Trade existingTrade = tradeRepository.findByTradePost_IdAndFromUser_UsernameAndToUser_Username(tradePostId, fromUsername, toUsername).orElse(null);
        if (existingTrade != null) {
            return existingTrade;
        }
        
        User fromUser = validationUtils.checkExists(
                fromUsername, userRepository, "User not found: " + fromUsername);
        User toUser = validationUtils.checkExists(
                toUsername, userRepository, "User not found: " + toUsername);
        TradeBusinessStep businessStep = TradeBusinessStep.NEW;
        Trade trade = Trade.builder()
                .tradePost(tradePost)
                .fromUser(fromUser)
                .toUser(toUser)
                .businessStep(businessStep)
                .build();
        tradeRepository.save(trade);
        return trade;
    }

    @Transactional
    public void updateTradeBusinessStep(Long tradePostId, TradeBusinessAction action, Long tradeId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        log.error("Updating trade business step for postId: {}, action: {}, principal: {}", tradePostId, action, principal.getName());

        log.error("got tradeId: {}", tradeId);
        Trade trade = validationUtils.checkNotNull(
                tradeRepository.findById(tradeId).orElse(null),
                "Trade not found: " + tradeId + ". need to call createIfYetReturn first.");

        TradeBusinessStep nextStep = tradeBusinessService.getNextBusinessStep(tradePostId, trade.getId(), action, principal);
        
        validationUtils.checkNotNull(nextStep, "Next business step not found for post: " + tradePostId);
        trade.setBusinessStep(nextStep);
        tradeRepository.save(trade);
    }

    public List<TradeBusinessAction> getAvailableActions(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return tradeBusinessService.getAvailableActions(tradePostId, principal.getName());
    }

    public Trade findByTradePost_Id(Long tradePostId, Principal principal) {
        validationUtils.checkPrincipal(principal);
        return tradeRepository.findByTradePost_IdAndFromUser_Username(tradePostId, principal.getName()).getFirst();
    }

    public Integer countTradesByTradePostId(Long tradePostId) {
        return tradeRepository.countByTradePost_Id(tradePostId);
    }
}
