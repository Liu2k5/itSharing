package com.exe.itsharing.service.trade;

import org.springframework.stereotype.Service;

import com.exe.itsharing.dto.trade.TradeDto;
import com.exe.itsharing.entity.trade.Trade;
import com.exe.itsharing.entity.trade.TradePost;
import com.exe.itsharing.entity.user.User;
import com.exe.itsharing.interfaces.DtoMapping;
import com.exe.itsharing.repository.trade.TradeRepository;
import com.exe.itsharing.service.user.UserService;
import com.exe.itsharing.util.Utils;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class TradeService implements DtoMapping<Trade, TradeDto> {
    private final TradeRepository tradeRepository;
    private final UserService userService;
    private final TradePostService tradePostService;
    private final Utils utils;

    public Trade findById(Long tradeId) {
        return tradeRepository.findById(tradeId).orElse(null);
    }

    @Override
    public TradeDto toDto(Trade entity) {
        if (entity == null) {
            return null;
        }
        return TradeDto.builder()
                .id(entity.getId())
                .fromUsername(entity.getFromUser().getUsername())
                .toUsername(entity.getToUser().getUsername())
                .tradePostId(entity.getTradePost().getId())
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
                .fromUser(fromUser)
                .toUser(toUser)
                .tradePost(tradePost)
                .build();
    }
}
